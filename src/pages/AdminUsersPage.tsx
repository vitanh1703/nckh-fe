import { useEffect, useState } from "react";
import { api } from "../lib/api";
import type { AuthUser } from "../lib/auth";
import { Badge, Button } from "../components/ui";
import { Pagination } from "../components/common/Controls";
import type { AdminUserSummary } from "../types";

const PAGE_SIZE = 20;

function currentDbId(authUser: AuthUser): number {
  return Number(authUser.userId.replace(/^user:/, ""));
}

export default function AdminUsersPage({ authUser }: { authUser: AuthUser }) {
  const [users, setUsers] = useState<AdminUserSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<number | null>(null);

  const selfId = currentDbId(authUser);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  useEffect(() => {
    setLoading(true);
    setError(null);
    api
      .getAdminUsers(authUser.token, page - 1, PAGE_SIZE)
      .then((res) => {
        setUsers(res.content);
        setTotal(res.totalElements);
      })
      .catch(() => setError("Không tải được danh sách người dùng."))
      .finally(() => setLoading(false));
  }, [authUser.token, page]);

  const toggleLock = (target: AdminUserSummary) => {
    setActionError(null);
    setPendingId(target.id);
    const call = target.locked ? api.unlockUser(authUser.token, target.id) : api.lockUser(authUser.token, target.id);
    call
      .then((updated) => setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u))))
      .catch((err) => setActionError(err instanceof Error ? err.message : "Đã xảy ra lỗi, vui lòng thử lại."))
      .finally(() => setPendingId(null));
  };

  return (
    <main className="screen">
      <section className="page-intro">
        <h2>Quản lý người dùng</h2>
      </section>

      {loading && <div className="search-status" role="status">Đang tải danh sách người dùng…</div>}
      {error && <div className="search-status search-status--error" role="alert">{error}</div>}

      {!loading && !error && (
        <>
          {actionError && <p className="auth-error" role="alert">{actionError}</p>}

          <section className="table-card">
            <div className="table-head">
              <h3>Người dùng ({total})</h3>
            </div>
            <table>
              <caption className="sr-only">Danh sách tài khoản người dùng</caption>
              <thead>
                <tr>
                  <th scope="col">Email</th>
                  <th scope="col">Vai trò</th>
                  <th scope="col">Trạng thái</th>
                  <th scope="col">Ngày tạo</th>
                  <th scope="col">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.email}</td>
                    <td>{u.role === "admin" ? <Badge tone="info">Quản trị viên</Badge> : "Người dùng"}</td>
                    <td>
                      {u.locked ? <Badge tone="danger">Đã khóa</Badge> : <Badge tone="success">Đang hoạt động</Badge>}
                    </td>
                    <td>{new Date(u.createdAt).toLocaleDateString("vi-VN")}</td>
                    <td>
                      {u.id === selfId ? (
                        <span className="hint">Tài khoản của bạn</span>
                      ) : (
                        <Button
                          variant={u.locked ? "secondary" : "danger"}
                          size="sm"
                          loading={pendingId === u.id}
                          onClick={() => toggleLock(u)}
                        >
                          {u.locked ? "Mở khóa" : "Khóa"}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <Pagination page={page} totalPages={totalPages} pending={loading} onChange={setPage} />
        </>
      )}
    </main>
  );
}
