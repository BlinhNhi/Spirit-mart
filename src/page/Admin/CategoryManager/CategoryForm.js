import React, { useContext, useEffect, useState } from "react";
import { Form, Input, notification } from "antd";
import { useFormik } from "formik";
import { addDoc, collection, doc, setDoc } from "firebase/firestore";
import myContext from "../../../Context/MyContext";
import { fireDB } from "../../../Firebase/FirebaseConfig";
import RightModal from "../../../Component/Modal/ModalRight";
import ButtonCustom from "../../../Component/Button";

const CategoryForm = ({ open, onClose, category, onCreated }) => {
  const {  getAllCategoriesFunction } = useContext(myContext);
  const [isSaving, setIsSaving] = useState(false);

  const isEditing = Boolean(category?.id);

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      name: category?.name || "",
      namelink: category?.namelink || "",
    },
    onSubmit: async (values) => {
      const name = values.name.trim();
      const namelink = values.namelink.trim();

      if (!name || !namelink) {
        notification.error({
          message: "Lỗi!",
          description: "Vui lòng điền đầy đủ thông tin danh mục!",
        });
        return;
      }

      try {
        setIsSaving(true);

        const categoryData = {
          name,
          namelink,
        };

        if (isEditing) {
          await setDoc(doc(fireDB, "category", category.id), categoryData, {
            merge: true,
          });
        } else {
          await addDoc(collection(fireDB, "category"), categoryData);
        }

        onClose();

        notification.success({
          message: "Thành Công",
          description: isEditing
            ? "Cập nhật danh mục thành công!"
            : "Thêm danh mục thành công!",
        });

        // Refresh danh sách sau khi Modal đã đóng
        await getAllCategoriesFunction?.();
        onCreated?.();
      } catch (error) {
        console.error(error);

        notification.error({
          message: "Lỗi!",
          description: isEditing
            ? "Cập nhật danh mục thất bại!"
            : "Thêm danh mục thất bại!",
        });
      } finally {
        setIsSaving(false);
      }
    },
  });

  useEffect(() => {
    if (open) {
      formik.setValues({
        name: category?.name || "",
        namelink: category?.namelink || "",
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, category?.id]);

  const handleClose = () => {
    formik.resetForm();
    onClose();
  };

  const footer = (
    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
      <ButtonCustom
        type="button"
        onClick={handleClose}
        className="
    !h-10
    !bg-gray-200 !text-gray-700 w-2/5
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
        disabled={isSaving}
        className="w-full"
      >
        {isSaving
          ? "Đang lưu..."
          : isEditing
            ? "Cập nhật danh mục"
            : "Thêm danh mục"}
      </ButtonCustom>
    </div>
  );

  return (
    <RightModal
      open={open}
      onClose={handleClose}
      title={isEditing ? "Cập Nhật Danh Mục" : "Thêm Danh Mục"}
      description={
        isEditing
          ? "Chỉnh sửa thông tin danh mục hiện tại."
          : "Nhập thông tin để tạo danh mục mới."
      }
      width={750}
      footer={footer}
    >
      <Form layout="vertical" onSubmitCapture={formik.handleSubmit}>
        <Form.Item
          label={
            <span className="text-sm font-medium dark:text-gray-200">
              Tên Danh Mục
            </span>
          }
          required
        >
          <Input
            name="name"
            placeholder="Nhập tên danh mục"
            value={formik.values.name}
            onChange={formik.handleChange}
          />
        </Form.Item>

        <Form.Item
          label={
            <span className="text-sm font-medium dark:text-gray-200">
              Đường Dẫn Danh Mục
            </span>
          }
          required
        >
          <Input
            name="namelink"
            placeholder="Nhập đường dẫn danh mục"
            value={formik.values.namelink}
            onChange={formik.handleChange}
          />
        </Form.Item>
      </Form>
    </RightModal>
  );
};

export default CategoryForm;
