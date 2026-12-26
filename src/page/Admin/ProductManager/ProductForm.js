import React, { useContext, useEffect, useState } from 'react';
import { Form, Input, notification, Select } from 'antd';
import { useFormik } from 'formik';
import { addDoc, collection, doc, setDoc } from 'firebase/firestore';
import { fireDB } from '../../../Firebase/FirebaseConfig';
import { apiUploadImages } from '../../../utils/generalAPI/apiCloudinary';
import { FaCamera, FaRegTrashAlt } from 'react-icons/fa';
import LoadingImage from '../../../Component/LoadingImage/LoadingImage';
import myContext from '../../../Context/MyContext';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import { parsePriceToNumber } from '../../../utils/parse/parsePriceToNumber';
import RightModal from '../../../Component/Modal/ModalRight';
import ButtonCustom from '../../../Component/Button';

const ProductForm = ({ open, onClose, product, onCreated }) => {
    const { getAllCategories } = useContext(myContext);

    const [isUploading, setIsUploading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [imagePreview, setImagePreview] = useState([]);

    const isEditing = Boolean(product?.id);

    const formik = useFormik({
        enableReinitialize: true,
        initialValues: {
            name: product?.name || '',
            rate: product?.rate?.toString() || '',
            description: product?.description || '',
            price: product?.price?.toString() || '',
            imagesProduct: product?.imagesProduct || '[]',
            quantity: product?.quantity?.toString() || '',
            category: product?.category || '',
        },
        onSubmit: async (values) => {
            if (
                !values.name.trim() ||
                !values.rate.trim() ||
                !values.price.trim() ||
                !values.quantity.toString().trim() ||
                !values.category
            ) {
                notification.error({
                    message: 'Thiếu thông tin',
                    description: 'Vui lòng điền đầy đủ thông tin sản phẩm!',
                });
                return;
            }

            if (isUploading) {
                notification.warning({
                    message: 'Đang tải ảnh',
                    description: 'Vui lòng chờ ảnh tải lên hoàn tất!',
                });
                return;
            }

            try {
                setIsSaving(true);

                const productData = {
                    name: values.name.trim(),
                    rate: values.rate.trim(),
                    description: values.description,
                    price: parsePriceToNumber(values.price),
                    quantity: values.quantity,
                    category: values.category,
                    imagesProduct: values.imagesProduct,
                };

                if (isEditing) {
                    await setDoc(
                        doc(fireDB, 'products', product.id),
                        {
                            ...productData,
                            updatedAt: new Date().toISOString(),
                        },
                        { merge: true }
                    );
                } else {
                    await addDoc(collection(fireDB, 'products'), {
                        ...productData,
                        createdAt: new Date().toISOString(),
                    });
                }

                notification.success({
                    message: 'Thành công',
                    description: isEditing
                        ? 'Cập nhật sản phẩm thành công!'
                        : 'Thêm sản phẩm thành công!',
                });

                formik.resetForm();
                setImagePreview([]);
                onClose();
                onCreated?.();
            } catch (error) {
                console.error(error);

                notification.error({
                    message: 'Lỗi',
                    description: isEditing
                        ? 'Cập nhật sản phẩm không thành công!'
                        : 'Thêm sản phẩm không thành công!',
                });
            } finally {
                setIsSaving(false);
            }
        },
    });

    // Đồng bộ ảnh khi mở modal tạo hoặc sửa
    useEffect(() => {
        if (open) {
            try {
                const images = product?.imagesProduct
                    ? JSON.parse(product.imagesProduct)
                    : [];

                setImagePreview(Array.isArray(images) ? images : []);
            } catch (error) {
                console.error('Không thể đọc danh sách ảnh sản phẩm:', error);
                setImagePreview([]);
            }
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, product?.id]);

    const handleChangeContent = (event, editor) => {
        formik.setFieldValue('description', editor.getData());
    };

    // Upload nhiều ảnh lên Cloudinary
    const handleFiles = async (event) => {
        const files = Array.from(event.target.files || []);

        if (!files.length) return;

        setIsUploading(true);

        try {
            const uploadedImages = [];

            for (const file of files) {
                if (!file.type.startsWith('image/')) {
                    notification.error({
                        message: 'File không hợp lệ',
                        description: `${file.name} không phải là ảnh.`,
                    });
                    continue;
                }

                const formData = new FormData();
                formData.append('file', file);
                formData.append('upload_preset', 'jzdubdw6');

                const response = await apiUploadImages(formData);

                if (response.status === 200) {
                    uploadedImages.push(response.data.secure_url);
                }
            }

            if (uploadedImages.length) {
                const nextImages = [...imagePreview, ...uploadedImages];

                setImagePreview(nextImages);
                formik.setFieldValue(
                    'imagesProduct',
                    JSON.stringify(nextImages)
                );
            }
        } catch (error) {
            console.error(error);

            notification.error({
                message: 'Lỗi tải ảnh',
                description: 'Không thể tải ảnh lên Cloudinary!',
            });
        } finally {
            setIsUploading(false);
            event.target.value = '';
        }
    };

    // Xóa ảnh
    const handleDeleteImage = (image) => {
        const nextImages = imagePreview.filter((item) => item !== image);

        setImagePreview(nextImages);
        formik.setFieldValue('imagesProduct', JSON.stringify(nextImages));
    };

    const handleClose = () => {
        if (isSaving || isUploading) return;

        formik.resetForm();
        setImagePreview([]);
        onClose();
    };

    const footer = (
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <ButtonCustom
                type="button"
                onClick={handleClose}
                disabled={isSaving || isUploading}
                className="
                    !h-10 !bg-gray-200 !text-gray-700
                    !border !border-gray-300 hover:!bg-gray-300
                    dark:!bg-gray-700 dark:!text-gray-200
                    dark:!border-gray-600 dark:hover:!bg-gray-600
                "
            >
                Hủy
            </ButtonCustom>

            <ButtonCustom
                type="button"
                onClick={formik.handleSubmit}
                disabled={isSaving || isUploading}
                className="!h-10"
            >
                {isUploading
                    ? 'Đang tải ảnh...'
                    : isSaving
                        ? 'Đang lưu...'
                        : isEditing
                            ? 'Cập Nhật Sản Phẩm'
                            : 'Thêm Sản Phẩm'}
            </ButtonCustom>
        </div>
    );

    return (
        <RightModal
            open={open}
            onClose={handleClose}
            title={isEditing ? 'Cập Nhật Sản Phẩm' : 'Thêm Sản Phẩm Mới'}
            description={
                isEditing
                    ? 'Chỉnh sửa thông tin sản phẩm hiện tại.'
                    : 'Nhập thông tin để thêm sản phẩm mới.'
            }
            width={750}
            footer={footer}
        >
            <Form layout="vertical" onSubmitCapture={formik.handleSubmit}>
                <Form.Item label={
                        <span className="text-sm font-medium dark:text-gray-200">
                           Tên sản phẩm
                        </span>
                    } required>
                    <Input
                        name="name"
                        value={formik.values.name}
                        onChange={formik.handleChange}
                        placeholder="Nhập tên sản phẩm..."
                    />
                </Form.Item>

                <Form.Item label={
                        <span className="text-sm font-medium dark:text-gray-200">
                            Đánh Giá
                        </span>
                    } required>
                    <Input
                        name="rate"
                        value={formik.values.rate}
                        onChange={formik.handleChange}
                        placeholder="Nhập đánh giá..."
                    />
                </Form.Item>

                <Form.Item label={
                        <span className="text-sm font-medium dark:text-gray-200">
                            Mô Tả Sản Phẩm
                        </span>
                    }>
                    <div className="overflow-hidden rounded-lg border border-gray-300 dark:border-gray-600">
                        <CKEditor
                            key={`${product?.id || 'new'}-${open}`}
                            editor={ClassicEditor}
                            data={formik.values.description}
                            onChange={handleChangeContent}
                            config={{
                                placeholder: 'Nhập mô tả sản phẩm...',
                            }}
                            onReady={(editor) => {
                                editor.editing.view.change((writer) => {
                                    writer.setStyle(
                                        'height',
                                        '200px',
                                        editor.editing.view.document.getRoot()
                                    );
                                });
                            }}
                        />
                    </div>
                </Form.Item>

                <Form.Item label={
                        <span className="text-sm font-medium dark:text-gray-200">
                            Giá Tiền
                        </span>
                    } required>
                    <Input
                        name="price"
                        value={formik.values.price}
                        onChange={formik.handleChange}
                        placeholder="Nhập giá sản phẩm..."
                    />
                </Form.Item>

                <Form.Item label={
                        <span className="text-sm font-medium dark:text-gray-200">
                            Số Lượng Sản Phẩm
                        </span>
                    } required>
                    <Input
                        name="quantity"
                        value={formik.values.quantity}
                        onChange={formik.handleChange}
                        placeholder="Nhập số lượng..."
                    />
                </Form.Item>

                <Form.Item label={
                        <span className="text-sm font-medium dark:text-gray-200">
                            Danh Mục
                        </span>
                    } required>
                    <Select
                        value={formik.values.category || undefined}
                        placeholder="Chọn danh mục sản phẩm"
                        options={(getAllCategories || []).map((item) => ({
                            label: item.name,
                            value: item.name,
                        }))}
                        onChange={(value) =>
                            formik.setFieldValue('category', value)
                        }
                    />
                </Form.Item>

                <Form.Item label={
                        <span className="text-sm font-medium dark:text-gray-200">
                            Hình Ảnh Sản Phẩm
                        </span>
                    }>
                    <div className="mb-4">
                        <label
                            htmlFor="product-images"
                            className="
                                flex h-[150px] w-full cursor-pointer
                                flex-col items-center justify-center gap-3
                                rounded-xl border-2 border-dashed border-orange-300
                                bg-orange-50 text-3xl text-primary
                                transition hover:bg-orange-100
                                dark:border-gray-600 dark:bg-gray-700
                            "
                        >
                            {isUploading ? (
                                <LoadingImage />
                            ) : (
                                <>
                                    <FaCamera />
                                    <span className="text-base font-medium">
                                        Thêm Ảnh
                                    </span>
                                </>
                            )}
                        </label>

                        <input
                            id="product-images"
                            type="file"
                            accept="image/*"
                            multiple
                            disabled={isUploading}
                            style={{ display: 'none' }}
                            onChange={handleFiles}
                        />
                    </div>

                    <h3 className="mb-3 font-medium">
                        Ảnh Đã Chọn ({imagePreview.length})
                    </h3>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {imagePreview.map((image) => (
                            <div
                                className="relative"
                                key={image}
                            >
                                <img
                                    src={image}
                                    alt="Ảnh sản phẩm"
                                    className="
                                        h-40 w-full rounded-lg
                                        bg-gray-100 object-contain
                                        dark:bg-gray-700
                                    "
                                />

                                <button
                                    type="button"
                                    title="Xóa ảnh"
                                    onClick={() => handleDeleteImage(image)}
                                    className="
                                        absolute right-2 top-2
                                        flex h-8 w-8 items-center justify-center
                                        rounded-full bg-red-500 text-white
                                        transition hover:bg-red-600
                                    "
                                >
                                    <FaRegTrashAlt />
                                </button>
                            </div>
                        ))}
                    </div>
                </Form.Item>
            </Form>
        </RightModal>
    );
};

export default ProductForm;