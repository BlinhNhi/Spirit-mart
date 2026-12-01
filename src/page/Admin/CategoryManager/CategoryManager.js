import { useContext, useState } from "react";
import { FaPlus } from "react-icons/fa";

import myContext from "../../../Context/MyContext";
import Loader from "../../../Component/Loader/Loader";
import ButtonCustom from "../../../Component/Button";
import ConfirmModal from "../../../Component/ConfirmModal";
import CategoryForm from "./CreateForm";
import DataTable, { RowActions } from "../../../Component/DataTable";

export default function CategoryMng() {
  const { loading, getAllCategories, deleteCategoryFunction } =
    useContext(myContext);

  const [openCreateCategory, setOpenCreateCategory] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const data = getAllCategories || [];

  const openCreate = () => {
    setSelectedCategory(null);
    setOpenCreateCategory(true);
  };

  const openEdit = (cat) => {
    setSelectedCategory(cat);
    setOpenCreateCategory(true);
  };

  const closeForm = () => {
    setOpenCreateCategory(false);
    setSelectedCategory(null);
  };

  const handleConfirmDelete = async () => {
    if (!categoryToDelete) return;
    try {
      setDeleting(true);
      await deleteCategoryFunction(categoryToDelete.id);
      setCategoryToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      title: "Mã Số",
      dataIndex: "id",
      width: "24%",
      sortable: true,
      render: (id) => (
        <span
          title={id}
          className="inline-block max-w-[180px] truncate rounded-md bg-primary/10 px-2 py-1 align-middle font-mono text-xs text-primary"
        >
          {id}
        </span>
      ),
    },
    {
      title: "Danh Mục",
      dataIndex: "name",
      width: "28%",
      sortable: true,
      className: "font-semibold text-gray-700 dark:text-gray-100",
    },
    {
      title: "Đường Dẫn Danh Mục",
      dataIndex: "namelink",
      sortable: true,
      hideOnMobile: true,
      render: (v) => (
        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium dark:bg-white/10">
          /{v}
        </span>
      ),
    },
    {
      title: "Quản Lý",
      key: "action",
      width: 140,
      align: "center",
      render: (_, cat) => (
        <RowActions
          onEdit={() => openEdit(cat)}
          onDelete={() => setCategoryToDelete(cat)}
        />
      ),
    },
  ];

  // chỉ chặn ở lần tải đầu tiên, không phụ thuộc loading toàn cục
  if (!getAllCategories) {
    return <Loader />;
  }

  return (
    <div>
      {/* tiêu đề trang */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-xl font-extrabold text-gray-600 dark:text-gray-100">
            Quản Lý Danh Mục
          </h3>
          <p className="text-sm text-gray-600 opacity-70 dark:text-gray-200">
            Thêm, sửa và xoá các danh mục sản phẩm của shop.
          </p>
        </div>

        <ButtonCustom className="!py-2.5" onClick={openCreate}>
          <FaPlus size={13} />
          Thêm Danh Mục
        </ButtonCustom>
      </div>

      <DataTable
        columns={columns}
        data={data}
        rowKey="id"
        loading={loading}
        searchable
        searchPlaceholder="Tìm theo tên hoặc đường dẫn..."
        searchKeys={["name", "namelink"]}
        pagination={{ pageSize: 5 }}
        emptyText="Chưa có danh mục nào"
        minRows={5}
      />

      {/* modal thêm / sửa: luôn nằm trong DOM nên không bị dựng lại */}
      <CategoryForm
        open={openCreateCategory}
        onClose={closeForm}
        category={selectedCategory}
      />

      <ConfirmModal
        isOpen={!!categoryToDelete}
        type="danger"
        title="Xoá danh mục?"
        message={`Bạn muốn xoá danh mục: ${categoryToDelete?.name || ""}?`}
        confirmText="Xoá"
        cancelText="Huỷ"
        onConfirm={handleConfirmDelete}
        onCancel={() => !deleting && setCategoryToDelete(null)}
        loading={deleting}
      />
    </div>
  );
}