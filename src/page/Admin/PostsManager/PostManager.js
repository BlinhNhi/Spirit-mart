
import { useContext, useState } from 'react';
import { FaPlus } from 'react-icons/fa';

import myContext from '../../../Context/MyContext';
import Loader from '../../../Component/Loader/Loader';
import ButtonCustom from '../../../Component/Button';
import ConfirmModal from '../../../Component/ConfirmModal';
import DataTable, { RowActions } from '../../../Component/DataTable';

import NoImage from '../../../assest/no-image.jpeg';
import PostForm from './PostForm';

export default function PostMng() {
    const {
        loading,
        getAllPosts,
        deletePostFunction,
        getAllPostsFunction,
    } = useContext(myContext);

    const [openFormPost, setOpenPostForm] = useState(false);
    const [selectedPost, setSelectedPost] = useState(null);
    const [postToDelete, setPostToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const data = getAllPosts || [];

    const openCreate = () => {
        setSelectedPost(null);
        setOpenPostForm(true);
    };

    // Mở modal cập nhật bài viết
    const openEdit = (post) => {
        setSelectedPost(post);
        setOpenPostForm(true);
    };

    // Đóng modal tạo / sửa
    const closeForm = () => {
        setOpenPostForm(false);
        setSelectedPost(null);
    };

    // Xác nhận xóa bài viết
    const handleConfirmDelete = async () => {
        if (!postToDelete) return;

        try {
            setDeleting(true);

            await deletePostFunction(postToDelete.id);

            setPostToDelete(null);
        } catch (error) {
            console.error(error);
        } finally {
            setDeleting(false);
        }
    };

    const columns = [
        {
            title: 'Mã Số',
            dataIndex: 'id',
            width: '15%',
            sortable: true,
            render: (id) => (
                <span
                    title={id}
                    className="
                        inline-block max-w-[180px] truncate
                        rounded-md bg-primary/10 px-2 py-1
                        align-middle font-mono text-xs text-primary
                    "
                >
                    {id}
                </span>
            ),
        },
        {
            title: 'Tiêu Đề Bài Viết',
            dataIndex: 'title',
            width: '25%',
            sortable: true,
            className: 'font-semibold text-gray-700 dark:text-gray-100',
        },
        {
            title: 'Nội Dung Bài Viết',
            dataIndex: 'content',
            width: '30%',
            render: (text) => (
                <p className="line-clamp-2 overflow-hidden text-sm text-gray-600 dark:text-gray-300">
                    {text?.replace(/<[^>]+>/g, '')}
                </p>
            ),
        },
        {
            title: 'Hình Ảnh',
            dataIndex: 'imagePost',
            width: '15%',
            hideOnMobile: true,
            render: (imagePost) => (
                <img
                    src={imagePost || NoImage}
                    alt="Ảnh bài viết"
                    className="
                        h-[50px] w-[50px] rounded-lg
                        border border-gray-300 object-cover
                        dark:border-gray-600
                    "
                />
            ),
        },
        {
            title: 'Quản Lý',
            key: 'action',
            width: 140,
            align: 'center',
            render: (_, post) => (
                <RowActions
                    onEdit={() => openEdit(post)}
                    onDelete={() => setPostToDelete(post)}
                />
            ),
        },
    ];

    // Chỉ chặn khi chưa tải dữ liệu lần đầu
    if (!getAllPosts) {
        return <Loader />;
    }

    return (
        <div>
            {/* Header */}
            <div className="
                mb-5 flex flex-col gap-3
                sm:flex-row sm:items-center sm:justify-between
            ">
                <ButtonCustom
                    className="flex w-50 items-center gap-1 rounded-lg px-2"
                    onClick={openCreate}
                >
                    <FaPlus className="text-sm" />
                    <p>Tạo Bài Viết</p>
                </ButtonCustom>
            </div>

            {/* Danh sách bài viết */}
            <DataTable
                columns={columns}
                data={data}
                rowKey="id"
                loading={loading}
                searchable
                searchPlaceholder="Tìm theo tiêu đề hoặc nội dung..."
                searchKeys={['title', 'content']}
                pagination={{ pageSize: 5 }}
                emptyText="Chưa có bài viết nào"
                minRows={5}
            />

            <PostForm
                open={openFormPost}
                onClose={closeForm}
                post={selectedPost}
                onCreated={() => getAllPostsFunction?.()}
            />

            {/* Modal xác nhận xóa */}
            <ConfirmModal
                isOpen={!!postToDelete}
                type="danger"
                title="Xoá bài viết?"
                message={`Bạn muốn xoá bài viết: ${postToDelete?.title || ''}?`}
                confirmText="Xoá"
                cancelText="Huỷ"
                onConfirm={handleConfirmDelete}
                onCancel={() => !deleting && setPostToDelete(null)}
                loading={deleting}
            />
        </div>
    );
}
