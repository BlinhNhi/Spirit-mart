import React, { useEffect, useRef, useState } from 'react';
import { Form, Input, notification, Tooltip } from 'antd';
import { useFormik } from 'formik';
import { addDoc, collection, doc, setDoc } from 'firebase/firestore';
import { fireDB } from '../../../Firebase/FirebaseConfig';
import { apiUploadImages } from '../../../utils/generalAPI/apiCloudinary';
import {
    FaRegTrashAlt,
    FaCloudUploadAlt,
    FaStar,
    FaRegStar,
} from 'react-icons/fa';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import RightModal from '../../../Component/Modal/ModalRight';
import ButtonCustom from '../../../Component/Button';

const MAX_IMAGES = 6;
const MAX_SIZE_MB = 5;

const PostForm = ({ open, onClose, post, onCreated }) => {
    const fileInputRef = useRef(null);
    const [images, setImages] = useState([]);
    // ảnh đang tải: [{ id, preview }]
    const [pending, setPending] = useState([]);
    const [dragging, setDragging] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const coverRef = useRef('');

    const isEditing = Boolean(post?.id);
    const isLoading = pending.length > 0;
    const totalImages = images.length + pending.length;
    const isFull = totalImages >= MAX_IMAGES;

    const formik = useFormik({
        enableReinitialize: true,
        initialValues: {
            title: post?.title || '',
            content: post?.content || '',
            imagePost: post?.imagePost || '',
        },
        onSubmit: async (values) => {
            if (isLoading) {
                notification.warning({
                    message: 'Đang tải ảnh',
                    description: 'Vui lòng chờ ảnh tải lên xong rồi hãy lưu bài!',
                });
                return;
            }

            if (!values.title.trim() || !values.content.trim()) {
                notification.error({
                    message: 'Thiếu thông tin',
                    description: 'Vui lòng nhập đầy đủ tiêu đề và nội dung!',
                });
                return;
            }

            try {
                setIsSaving(true);

                const postData = {
                    title: values.title.trim(),
                    content: values.content,
                    imagePost: values.imagePost, // ảnh bìa
                    imagesPost: images.map((img) => img.url), // toàn bộ ảnh đã tải
                };

                if (isEditing) {
                    await setDoc(
                        doc(fireDB, 'posts', post.id),
                        {
                            ...postData,
                            updatedAt: new Date().toISOString(),
                        },
                        { merge: true }
                    );
                } else {
                    await addDoc(collection(fireDB, 'posts'), {
                        ...postData,
                        createdAt: new Date().toISOString(),
                    });
                }

                notification.success({
                    message: 'Thành công',
                    description: isEditing
                        ? 'Cập nhật bài viết thành công!'
                        : 'Đăng bài viết thành công!',
                });

                formik.resetForm();
                setImages([]);
                setPending([]);
                onClose();
                onCreated?.();
            } catch (err) {
                console.error(err);

                notification.error({
                    message: 'Lỗi',
                    description: isEditing
                        ? 'Không thể cập nhật bài viết!'
                        : 'Không thể đăng bài viết!',
                });
            } finally {
                setIsSaving(false);
            }
        },
    });

    // luôn có ảnh bìa mới nhất để dùng trong các hàm async
    coverRef.current = formik.values.imagePost;

    // Đồng bộ ảnh khi mở modal tạo hoặc sửa
    useEffect(() => {
        if (open) {
            const list = post?.imagesPost?.length
                ? post.imagesPost
                : post?.imagePost
                    ? [post.imagePost]
                    : [];
            setImages(list.map((url, i) => ({ id: `init-${i}`, url })));
            setPending([]);
        }
    }, [open, post?.id]); // eslint-disable-line react-hooks/exhaustive-deps

    const handleContentChange = (event, editor) => {
        const data = editor.getData();
        formik.setFieldValue('content', data);
    };

    // Tải nhiều ảnh song song
    const uploadFiles = async (fileList) => {
        const files = Array.from(fileList || []);
        if (files.length === 0) return;

        const slots = MAX_IMAGES - images.length - pending.length;
        if (slots <= 0) {
            notification.warning({
                message: 'Đã đủ số ảnh',
                description: `Tối đa ${MAX_IMAGES} ảnh cho mỗi bài viết.`,
            });
            return;
        }

        const valid = [];
        files.forEach((file) => {
            if (!file.type.startsWith('image/')) {
                notification.error({
                    message: 'File không hợp lệ',
                    description: `"${file.name}" không phải là ảnh.`,
                });
            } else if (file.size > MAX_SIZE_MB * 1024 * 1024) {
                notification.error({
                    message: 'Ảnh quá lớn',
                    description: `"${file.name}" vượt quá ${MAX_SIZE_MB}MB.`,
                });
            } else {
                valid.push(file);
            }
        });

        if (valid.length > slots) {
            notification.warning({
                message: 'Vượt quá số ảnh cho phép',
                description: `Chỉ nhận thêm ${slots} ảnh, các ảnh còn lại đã bị bỏ qua.`,
            });
        }

        const items = valid.slice(0, slots).map((file) => ({
            id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
            file,
            preview: URL.createObjectURL(file),
        }));
        if (items.length === 0) return;

        setPending((prev) => [...prev, ...items]);

        await Promise.all(
            items.map(async (item) => {
                try {
                    const formData = new FormData();
                    formData.append('file', item.file);
                    formData.append('upload_preset', 'jzdubdw6');

                    const response = await apiUploadImages(formData);

                    if (response.status === 200) {
                        const url = response.data.secure_url;
                        setImages((prev) => [...prev, { id: item.id, url }]);

                        // ảnh đầu tiên tự thành ảnh bìa
                        if (!coverRef.current) {
                            coverRef.current = url;
                            formik.setFieldValue('imagePost', url);
                        }
                    } else {
                        throw new Error('Upload failed');
                    }
                } catch (err) {
                    console.error(err);
                    notification.error({
                        message: 'Upload ảnh thất bại',
                        description: `Không thể tải "${item.file.name}" lên Cloudinary!`,
                    });
                } finally {
                    URL.revokeObjectURL(item.preview);
                    setPending((prev) => prev.filter((p) => p.id !== item.id));
                }
            })
        );
    };

    const handleRemoveImage = (id) => {
        const removed = images.find((img) => img.id === id);
        const next = images.filter((img) => img.id !== id);
        setImages(next);

        // xoá đúng ảnh bìa thì chuyển bìa sang ảnh đầu còn lại
        if (removed?.url === formik.values.imagePost) {
            formik.setFieldValue('imagePost', next[0]?.url || '');
        }
    };

    const handleSetCover = (url) => {
        formik.setFieldValue('imagePost', url);
    };

    const handleClose = () => {
        if (isSaving || isLoading) return;

        formik.resetForm();
        setImages([]);
        onClose();
    };

    // Fix ResizeObserver warning (do CKEditor)
    useEffect(() => {
        function hideError(e) {
            if (
                e.message ===
                'ResizeObserver loop completed with undelivered notifications.'
            ) {
                document
                    .getElementById('webpack-dev-server-client-overlay')
                    ?.setAttribute('style', 'display: none');
            }
        }

        window.addEventListener('error', hideError);

        return () => window.removeEventListener('error', hideError);
    }, []);

    const footer = (
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <ButtonCustom
                type="button"
                onClick={handleClose}
                disabled={isSaving || isLoading}
                className="
                    !h-10
                    !bg-gray-200 !text-gray-700
                    !border !border-gray-300
                    hover:!bg-gray-300
                    dark:!bg-gray-700
                    dark:!text-gray-200
                    dark:!border-gray-600
                    dark:hover:!bg-gray-600 w-2/5
                "
            >
                Hủy
            </ButtonCustom>

            <ButtonCustom
                type="button"
                onClick={formik.handleSubmit}
                disabled={isSaving || isLoading}
                className="!h-10 w-full"
            >
                {isLoading
                    ? `Đang tải ${pending.length} ảnh...`
                    : isSaving
                        ? 'Đang lưu...'
                        : isEditing
                            ? 'Cập Nhật Bài Viết'
                            : 'Tạo Bài Viết'}
            </ButtonCustom>
        </div>
    );

    return (
        <RightModal
            open={open}
            onClose={handleClose}
            title={isEditing ? 'Cập Nhật Bài Viết' : 'Tạo Bài Viết Mới'}
            description={
                isEditing
                    ? 'Chỉnh sửa thông tin bài viết hiện tại.'
                    : 'Nhập thông tin để tạo bài viết mới.'
            }
            width={750}
            footer={footer}
        >
            <style>{`
                @keyframes postImgIn {
                    from { opacity: 0; transform: scale(0.85); }
                    to   { opacity: 1; transform: scale(1); }
                }
                @keyframes postShimmer {
                    0%   { transform: translateX(-100%); }
                    100% { transform: translateX(200%); }
                }
                @media (prefers-reduced-motion: reduce) {
                    .post-img-in { animation: none !important; }
                }
            `}</style>

            <Form layout="vertical" onSubmitCapture={formik.handleSubmit}>
                {/* Tiêu đề */}
                <Form.Item
                    label={
                        <span className="text-sm font-medium dark:text-gray-200">
                            Tiêu đề bài viết
                        </span>
                    }
                    required
                >
                    <Input
                        name="title"
                        value={formik.values.title}
                        onChange={formik.handleChange}
                        placeholder="Nhập tiêu đề bài viết..."
                        className="
                            !h-11 !rounded-lg
                            dark:!border-gray-600
                            dark:!bg-gray-700
                            dark:!text-gray-100
                            dark:!placeholder-gray-400
                        "
                    />
                </Form.Item>

                {/* Nội dung */}
                <Form.Item
                    label={
                        <span className="text-sm font-medium dark:text-gray-200">
                            Nội dung bài viết
                        </span>
                    }
                    required
                >
                    <div className="overflow-hidden rounded-lg border border-gray-300 dark:border-gray-600">
                        <CKEditor
                            key={`${post?.id || 'new'}-${open}`}
                            editor={ClassicEditor}
                            data={formik.values.content}
                            onChange={handleContentChange}
                            config={{
                                placeholder: 'Nhập nội dung bài viết...',
                            }}
                            onReady={(editor) => {
                                editor.editing.view.change((writer) => {
                                    writer.setStyle(
                                        'height',
                                        '250px',
                                        editor.editing.view.document.getRoot()
                                    );
                                });
                            }}
                        />
                    </div>
                </Form.Item>

                {/* Ảnh bài viết */}
                <Form.Item
                    label={
                        <span className="flex items-center gap-2 text-sm font-medium dark:text-gray-200">
                            Ảnh bài viết
                            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                                {totalImages}/{MAX_IMAGES}
                            </span>
                        </span>
                    }
                >
                    <div className="flex flex-col gap-4">
                        {/* khung kéo thả */}
                      <div
    onClick={() => {
        if (!isFull) {
            fileInputRef.current?.click();
        }
    }}
    onDragOver={(e) => {
        e.preventDefault();
        if (!isFull) setDragging(true);
    }}
    onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
            setDragging(false);
        }
    }}
    onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        if (!isFull) uploadFiles(e.dataTransfer.files);
    }}
    className={`group flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed
        px-4 py-8 text-center transition-all duration-300
        ${
            isFull
                ? 'cursor-not-allowed border-gray-300 bg-gray-100 opacity-60'
                : dragging
                    ? 'cursor-copy scale-[1.02] border-primary bg-primary/10 shadow-lg shadow-primary/20'
                    : 'cursor-pointer border-orange-200 bg-orange-50/50 hover:border-primary hover:bg-primary/5'
        }`}
>
    <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        multiple
        disabled={isFull}
        style={{ display: 'none' }}
        onChange={(e) => {
            uploadFiles(e.target.files);
            e.target.value = '';
        }}
    />
                            <span
                                className={`flex h-14 w-14 items-center justify-center rounded-full text-2xl transition-all duration-300
                                    ${
                                        dragging
                                            ? 'scale-110 bg-primary text-white'
                                            : 'bg-primary/10 text-primary group-hover:-translate-y-1 group-hover:bg-primary group-hover:text-white'
                                    }`}
                            >
                                <FaCloudUploadAlt />
                            </span>
                            <p className="text-sm font-semibold text-gray-700 dark:text-gray-100">
                                {isFull
                                    ? 'Đã đạt số ảnh tối đa'
                                    : dragging
                                        ? 'Thả ảnh vào đây'
                                        : 'Kéo thả ảnh vào đây hoặc bấm để chọn'}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                PNG, JPG, WEBP · tối đa {MAX_SIZE_MB}MB · được chọn nhiều ảnh cùng lúc
                            </p>
                        </div>

                        {/* thông báo đang tải */}
                        {isLoading && (
                            <p className="flex items-center gap-2 text-sm font-medium text-primary">
                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                                Đang tải {pending.length} ảnh lên, vui lòng chờ trước khi lưu bài...
                            </p>
                        )}

                        {/* lưới ảnh */}
                        {totalImages > 0 && (
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                                {images.map((img) => {
                                    const isCover = img.url === formik.values.imagePost;
                                    return (
                                        <div
                                            key={img.id}
                                            style={{ animation: 'postImgIn 0.4s ease-out both' }}
                                            className={`post-img-in group/img relative aspect-square overflow-hidden rounded-xl border-2 bg-white
                                                transition-all duration-300
                                                ${
                                                    isCover
                                                        ? 'border-primary shadow-lg shadow-primary/30'
                                                        : 'border-orange-200 dark:border-white/10'
                                                }`}
                                        >
                                            <img
                                                src={img.url}
                                                alt="Ảnh bài viết"
                                                className="h-full w-full object-cover transition-transform duration-500 group-hover/img:scale-110"
                                            />

                                            {isCover && (
                                                <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[11px] font-bold text-white shadow-md">
                                                    <FaStar size={10} />
                                                    Ảnh bìa
                                                </span>
                                            )}

                                            {/* nút thao tác: mobile luôn hiện, desktop hiện khi rê chuột */}
                                            <div className="absolute inset-x-0 bottom-0 flex items-center justify-end gap-2 bg-gradient-to-t from-black/70 to-transparent p-2
                                                transition-all duration-300 md:translate-y-full md:opacity-0 md:group-hover/img:translate-y-0 md:group-hover/img:opacity-100">
                                                {!isCover && (
                                                    <Tooltip title="Đặt làm ảnh bìa"><button
                                                        type="button"
                                                        onClick={() => handleSetCover(img.url)}
                                                        aria-label="Đặt làm ảnh bìa"
                                                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-primary
                                                            transition-all duration-200 hover:scale-110 hover:bg-primary hover:text-white active:scale-90"
                                                    >
                                                        <FaRegStar />
                                                    </button>
                                                    </Tooltip>
                                                )}
                                                <Tooltip title="Xóa ảnh"><button
                                                    type="button"
                                                    onClick={() => handleRemoveImage(img.id)}
                                                    
                                                    aria-label="Xóa ảnh"
                                                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-red-500
                                                        transition-all duration-200 hover:scale-110 hover:bg-red-500 hover:text-white active:scale-90"
                                                >
                                                    <FaRegTrashAlt />
                                                </button>
                                                </Tooltip>
                                            </div>
                                        </div>
                                    );
                                })}

                                {/* ảnh đang tải */}
                                {pending.map((p) => (
                                    <div
                                        key={p.id}
                                        style={{ animation: 'postImgIn 0.4s ease-out both' }}
                                        className="post-img-in relative aspect-square overflow-hidden rounded-xl border-2 border-primary/50 bg-white"
                                    >
                                        <img
                                            src={p.preview}
                                            alt="Đang tải ảnh"
                                            className="h-full w-full scale-110 object-cover opacity-70 blur-sm"
                                        />
                                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/40 text-white">
                                            <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-white border-t-transparent" />
                                            <span className="text-xs font-semibold">Đang tải lên...</span>
                                        </div>
                                        <div className="absolute inset-x-0 bottom-0 h-1.5 overflow-hidden bg-white/30">
                                            <div
                                                className="h-full w-1/2 rounded-full bg-primary"
                                                style={{ animation: 'postShimmer 1.2s ease-in-out infinite' }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </Form.Item>
            </Form>
        </RightModal>
    );
};

export default PostForm;