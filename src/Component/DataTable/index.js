import React, { useEffect, useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LuSearch,
  LuX,
  LuArrowUp,
  LuArrowDown,
  LuArrowUpDown,
  LuInbox,
  LuPencil,
  LuTrash2,
  LuEye,
} from "react-icons/lu";
import PaginationProduct from "../PaginationProduct/PaginationProduct";

/* bỏ dấu để tìm "dola" ra "Đô La" */
const normalize = (v) =>
  String(v ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");

const defaultCompare = (key) => (a, b) =>
  String(a?.[key] ?? "").localeCompare(String(b?.[key] ?? ""), "vi", {
    numeric: true,
  });

function Highlight({ text, keyword }) {
  const str = text == null ? "" : String(text);
  const kw = (keyword || "").trim();
  if (!kw) return str;
  const i = str.toLowerCase().indexOf(kw.toLowerCase());
  if (i === -1) return str;
  return (
    <>
      {str.slice(0, i)}
      <mark className="rounded bg-primary/30 px-0.5 text-inherit">
        {str.slice(i, i + kw.length)}
      </mark>
      {str.slice(i + kw.length)}
    </>
  );
}

/* nút sửa / xoá dùng chung cho cột thao tác */
export function RowActions({ onView, editTo, onEdit, onDelete, extra }) {
  const base =
    "group/btn inline-flex h-9 w-9 items-center justify-center rounded-full text-base " +
    "transition-all duration-300 hover:-translate-y-0.5 active:scale-90";
  return (
    <div className="flex items-center justify-center gap-2">
      {extra}
      {onView && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onView();
          }}
          title="Xem chi tiết"
          aria-label="Xem chi tiết"
          className={`${base} bg-blue-500/10 text-blue-500 hover:bg-blue-500 hover:text-white hover:shadow-md hover:shadow-blue-500/30`}
        >
          <LuEye className="transition-transform duration-300 group-hover/btn:scale-125" />
        </button>
      )}
      {(editTo || onEdit) &&
        (editTo ? (
          <NavLink
            to={editTo}
            title="Chỉnh sửa"
            aria-label="Chỉnh sửa"
            className={`${base} bg-primary/10 text-primary hover:bg-primary hover:text-white hover:shadow-md hover:shadow-primary/30`}
          >
            <LuPencil className="transition-transform duration-300 group-hover/btn:-rotate-12" />
          </NavLink>
        ) : (
          <button
            type="button"
            onClick={onEdit}
            title="Chỉnh sửa"
            aria-label="Chỉnh sửa"
            className={`${base} bg-primary/10 text-primary hover:bg-primary hover:text-white hover:shadow-md hover:shadow-primary/30`}
          >
            <LuPencil className="transition-transform duration-300 group-hover/btn:-rotate-12" />
          </button>
        ))}
      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          title="Xoá"
          aria-label="Xoá"
          className={`${base} bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white hover:shadow-md hover:shadow-red-500/30`}
        >
          <LuTrash2 className="transition-transform duration-300 group-hover/btn:rotate-12" />
        </button>
      )}
    </div>
  );
}

/**
 * columns: [{ title, dataIndex, key, width, align, sortable, sorter(a,b),
 *             searchable(false = bỏ qua khi tìm), hideOnMobile, className,
 *             render(value, record, index) }]
 *
 * pagination:
 *   - bỏ trống / false      : không phân trang
 *   - true | { pageSize }   : phân trang phía client
 *   - { current, pageSize, total, onChange(page, pageSize) } : phân trang phía server
 */
function DataTable({
  columns = [],
  data = [],
  rowKey = "id",
  loading = false,
  title,
  extra,
  searchable = false,
  searchPlaceholder = "Tìm kiếm...",
  searchKeys,
  pagination = false,
  emptyText = "Không có dữ liệu",
  minRows = 5,
  minWidth = 720,
  rowHeight = 112,
  onRowClick,
}) {
  const [keyword, setKeyword] = useState("");
  const [sort, setSort] = useState({ key: null, dir: null });
  const [innerPage, setInnerPage] = useState(1);

  const pg = pagination === true ? {} : pagination || null;
  const serverSide = !!pg && typeof pg.total === "number";
  const pageSize = pg?.pageSize || 8;
  const fillTo = pg ? pageSize : minRows;
  const currentPage = serverSide && pg.current ? pg.current : innerPage;
  const cellHeight = rowHeight - 24; // trừ padding trên + dưới (py-3)

  const colKey = (c) => c.key || c.dataIndex;

  const processed = useMemo(() => {
    let rows = [...data];

    if (searchable && keyword.trim()) {
      const kw = normalize(keyword.trim());
      const keys =
        searchKeys ||
        columns
          .filter((c) => c.dataIndex && c.searchable !== false)
          .map((c) => c.dataIndex);
      rows = rows.filter((r) =>
        keys.some((k) => normalize(r?.[k]).includes(kw)),
      );
    }

    if (sort.key) {
      const col = columns.find((c) => colKey(c) === sort.key);
      if (col) {
        const cmp = col.sorter || defaultCompare(col.dataIndex);
        rows.sort((a, b) => (sort.dir === "asc" ? cmp(a, b) : -cmp(a, b)));
      }
    }
    return rows;
  }, [data, keyword, sort, columns, searchable, searchKeys]); // eslint-disable-line react-hooks/exhaustive-deps

  const total = serverSide ? pg.total : processed.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  // đổi từ khoá / sắp xếp thì về trang 1
  useEffect(() => {
    setInnerPage(1);
  }, [keyword, sort.key, sort.dir]);

  // xoá bớt dữ liệu làm số trang giảm thì lùi lại
  useEffect(() => {
    if (!serverSide && innerPage > totalPages) setInnerPage(totalPages);
  }, [totalPages]); // eslint-disable-line react-hooks/exhaustive-deps

  const rows =
    pg && !serverSide
      ? processed.slice((currentPage - 1) * pageSize, currentPage * pageSize)
      : processed;

  const handlePageChange = (page) => {
    setInnerPage(page);
    pg?.onChange?.(page, pageSize);
  };

  const toggleSort = (col) => {
    const key = colKey(col);
    setSort((s) => {
      if (s.key !== key) return { key, dir: "asc" };
      if (s.dir === "asc") return { key, dir: "desc" };
      return { key: null, dir: null };
    });
  };

  const getRowKey = (r, i) =>
    typeof rowKey === "function" ? rowKey(r) : (r?.[rowKey] ?? i);

  const from = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const to = Math.min(currentPage * pageSize, total);

  const alignClass = (a) =>
    a === "center" ? "text-center" : a === "right" ? "text-right" : "text-left";

  const hideClass = (col) => (col.hideOnMobile ? "hidden md:table-cell" : "");

  return (
    <div className="overflow-hidden rounded-2xl border border-orange-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#131a2a]">
      <style>{`
        @keyframes dtRowIn {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @media (prefers-reduced-motion: reduce) { .dt-row { animation: none !important; } }
      `}</style>

      {/* thanh công cụ */}
      {(title || extra || searchable) && (
        <div className="flex flex-col gap-3 border-b border-orange-200 p-4 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="min-w-0">
            {title && (
              <h3 className="text-lg font-bold text-gray-600 dark:text-gray-100">
                {title}
              </h3>
            )}
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {total} kết quả
              {searchable && keyword.trim() && ` cho “${keyword.trim()}”`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {searchable && (
              <div className="group relative w-full sm:w-72">
                <LuSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 transition-colors duration-200 group-focus-within:text-primary" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-full rounded-full border border-orange-200 bg-orange-50/50 py-2 pl-10 pr-9 text-sm
                    text-gray-600 outline-none transition-all duration-200 placeholder:text-gray-400
                    focus:border-primary focus:ring-4 focus:ring-primary/15
                    dark:border-white/10 dark:bg-[#0b0f1a] dark:text-gray-200"
                />
                {keyword && (
                  <button
                    type="button"
                    onClick={() => setKeyword("")}
                    aria-label="Xoá từ khoá"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-primary"
                  >
                    <LuX />
                  </button>
                )}
              </div>
            )}
            {extra}
          </div>
        </div>
      )}

      {/* bảng */}
      <div className="overflow-x-auto scrollbar-hide">
        <table className="w-full border-collapse" style={{ minWidth }}>
          <thead>
            <tr className="bg-orange-50/70 dark:bg-white/5">
              {columns.map((col) => {
                const key = colKey(col);
                const canSort = col.sortable || !!col.sorter;
                const active = sort.key === key;
                return (
                  <th
                    key={key}
                    style={{ width: col.width }}
                    aria-sort={
                      active
                        ? sort.dir === "asc"
                          ? "ascending"
                          : "descending"
                        : "none"
                    }
                    className={`px-5 py-4 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400
                      ${alignClass(col.align)} ${hideClass(col)}`}
                  >
                    {canSort ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(col)}
                        className={`group/sort inline-flex items-center gap-1.5 uppercase tracking-wider transition-colors duration-200 hover:text-primary
                          ${active ? "text-primary" : ""}`}
                      >
                        {col.title}
                        {active ? (
                          sort.dir === "asc" ? (
                            <LuArrowUp />
                          ) : (
                            <LuArrowDown />
                          )
                        ) : (
                          <LuArrowUpDown className="opacity-40 transition-opacity group-hover/sort:opacity-100" />
                        )}
                      </button>
                    ) : (
                      col.title
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody key={`${currentPage}-${keyword}`}>
            {loading ? (
              Array.from({ length: fillTo }).map((_, r) => (
                <tr
                  key={r}
                  style={{ height: rowHeight }}
                  className="border-t border-orange-100 dark:border-white/5"
                >
                  {columns.map((col, c) => (
                    <td
                      key={colKey(col)}
                      className={`px-5 py-3 ${hideClass(col)}`}
                    >
                      <div
                        style={{ height: cellHeight }}
                        className="flex items-center"
                      >
                        <div
                          className="h-4 animate-pulse rounded-full bg-gray-200 dark:bg-white/10"
                          style={{ width: `${55 + ((r * 7 + c * 13) % 35)}%` }}
                        />
                      </div>
                    </td>
                  ))}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-5"
                  style={{ height: rowHeight * fillTo }}
                >
                  <div className="flex flex-col items-center gap-2 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-3xl text-primary">
                      <LuInbox />
                    </div>
                    <p className="text-base font-semibold text-gray-600 dark:text-gray-200">
                      {keyword.trim()
                        ? "Không tìm thấy kết quả phù hợp"
                        : emptyText}
                    </p>
                    {keyword.trim() && (
                      <button
                        type="button"
                        onClick={() => setKeyword("")}
                        className="text-sm font-medium text-primary hover:underline"
                      >
                        Xoá từ khoá tìm kiếm
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              <>
                {rows.map((record, index) => (
                  <tr
                    key={getRowKey(record, index)}
                    onClick={onRowClick ? () => onRowClick(record) : undefined}
                    style={{
                      height: rowHeight,
                      animation: `dtRowIn 0.35s ease-out ${index * 40}ms both`,
                    }}
                    className={`dt-row border-t border-orange-100 transition-colors duration-200 hover:bg-primary/5 dark:border-white/5 dark:hover:bg-white/5
                      ${onRowClick ? "cursor-pointer" : ""}`}
                  >
                    {columns.map((col) => {
                      const value = col.dataIndex
                        ? record?.[col.dataIndex]
                        : undefined;
                      return (
                        <td
                          key={colKey(col)}
                          className={`px-5 py-3 text-sm text-gray-600 dark:text-gray-200
                            ${alignClass(col.align)} ${hideClass(col)} ${col.className || ""}`}
                        >
                          <div
                            style={{ height: cellHeight }}
                            className="flex flex-col justify-center overflow-hidden"
                          >
                            {col.render ? (
                              <div>{col.render(value, record, index)}</div>
                            ) : (
                              <div
                                className="line-clamp-3 break-words"
                                title={String(value ?? "")}
                              >
                                <Highlight
                                  text={value}
                                  keyword={searchable ? keyword : ""}
                                />
                              </div>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}

                {/* dòng trống: cùng chiều cao với dòng thật */}
                {Array.from({ length: Math.max(0, fillTo - rows.length) }).map(
                  (_, i) => (
                    <tr
                      key={`empty-row-${i}`}
                      aria-hidden="true"
                      style={{ height: rowHeight }}
                      className="border-t border-orange-100 dark:border-white/5"
                    >
                      {columns.map((col) => (
                        <td
                          key={colKey(col)}
                          className={`px-5 py-3 ${hideClass(col)}`}
                        >
                          <div style={{ height: cellHeight }} />
                        </td>
                      ))}
                    </tr>
                  ),
                )}
              </>
            )}
          </tbody>
        </table>
      </div>

      {/* chân bảng + phân trang: ẩn bằng invisible để vẫn giữ chỗ */}
      {pg && (
        <div
          className={`flex flex-col items-center gap-3 border-t border-orange-200 p-4 dark:border-white/10 sm:flex-row sm:justify-between
            ${loading || total === 0 ? "invisible" : ""}`}
        >
          <p className="text-sm text-gray-600 opacity-80 dark:text-gray-200">
            Hiển thị{" "}
            <span className="font-bold text-primary">
              {from}–{to}
            </span>{" "}
            / {total}
          </p>
          <PaginationProduct
            currentPage={currentPage}
            totalCount={total}
            pageSize={pageSize}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </div>
  );
}

export default DataTable;