
import React, { useContext, useEffect, useState } from 'react';
import { Form, Input, Button, notification } from 'antd';
import { useFormik } from 'formik';
import { addDoc, collection, doc, setDoc } from 'firebase/firestore';
import { fireDB } from '../../../Firebase/FirebaseConfig';
import { apiUploadImages } from '../../../utils/generalAPI/apiCloudinary';
import { FaRegTrashAlt, FaImage } from 'react-icons/fa';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import RightModal from '../../../Component/Modal/ModalRight';
import ButtonCustom from '../../../Component/Button';
import LoadingImage from '../../../Component/LoadingImage/LoadingImage';

const PostForm = ({ open, onClose, post, onCreated }) => {
    const [imagePreview, setImagePreview] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const isEditing = Boolean(post?.id);

    const formik = useFormik({
        enableReinitialize: true,
        initialValues: {
            title: post?.title || '',
            content: post?.content || '',
            imagePost: post?.imagePost || '',
        },
        onSubmit: async (values) => {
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
                    imagePost: values.imagePost,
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
                setImagePreview([]);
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

    // Đồng bộ ảnh khi mở modal tạo hoặc sửa
    useEffect(() => {
        if (open) {
            setImagePreview(post?.imagePost ? [post.imagePost] : []);
        }
    }, [open, post?.id]);

    const handleContentChange = (event, editor) => {
        const data = editor.getData();
        formik.setFieldValue('content', data);
    };

    const handleFileUpload = async (e) => {
        e.stopPropagation();

        const file = e.target.files?.[0];

        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', 'jzdubdw6');

        try {
            setIsLoading(true);

            const response = await apiUploadImages(formData);

            if (response.status === 200) {
                const imageUrl = response.data.secure_url;

                setImagePreview([imageUrl]);
                formik.setFieldValue('imagePost', imageUrl);

                notification.success({
                    message: 'Thành công',
                    description: 'Tải ảnh lên thành công!',
                });
            }
        } catch (err) {
            console.error(err);

            notification.error({
                message: 'Upload ảnh thất bại',
                description: 'Không thể tải ảnh lên Cloudinary!',
            });
        } finally {
            setIsLoading(false);
            e.target.value = '';
        }
    };

    const handleDeleteImage = () => {
        setImagePreview([]);
        formik.setFieldValue('imagePost', '');
    };

    const handleClose = () => {
        if (isSaving || isLoading) return;

        formik.resetForm();
        setImagePreview([]);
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
                    dark:hover:!bg-gray-600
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
                {isSaving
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
            <Form
                layout="vertical"
                onSubmitCapture={formik.handleSubmit}
            >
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

                {/* Ảnh tiêu đề */}
                <Form.Item
                    label={
                        <span className="text-sm font-medium dark:text-gray-200">
                            Ảnh tiêu đề
                        </span>
                    }
                >
                    <div className="
                        rounded-lg border border-dashed border-gray-300
                        bg-gray-50 p-4
                        dark:border-gray-600 dark:bg-gray-700/40
                    ">
                        <div className="flex flex-col gap-3">
                            <label className="
                                flex w-fit cursor-pointer items-center gap-2
                                rounded-lg border border-gray-300 bg-white
                                px-4 py-2 text-sm font-medium text-gray-700
                                transition hover:bg-gray-100
                                dark:border-gray-600 dark:bg-gray-700
                                dark:text-gray-200 dark:hover:bg-gray-600
                            ">
                                <FaImage />
                                Chọn ảnh
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileUpload}
                                    className="hidden"
                                    disabled={isLoading}
                                />
                            </label>

                            {isLoading && <LoadingImage />}

                            {imagePreview.length > 0 && (
                                <div className="flex flex-col gap-2">
                                    <img
                                        src={imagePreview[0]}
                                        alt="Ảnh xem trước bài viết"
                                        className="
                                            h-[200px] w-full max-w-[300px]
                                            rounded-lg border border-gray-200
                                            object-cover dark:border-gray-600
                                        "
                                    />

                                    <Button
                                        type="link"
                                        danger
                                        icon={<FaRegTrashAlt />}
                                        onClick={handleDeleteImage}
                                        className="!w-fit !px-0"
                                    >
                                        Xóa ảnh
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>
                </Form.Item>
            </Form>
        </RightModal>
    );
};

export default PostForm;
