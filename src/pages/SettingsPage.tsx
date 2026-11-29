import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Button, Card, Chip, Input } from "../components/ui";
import { Pagination } from "../components/common/Controls";
import { usePlatforms } from "../lib/platforms";

const CATEGORIES_PER_PAGE = 40;

export default function SettingsPage({ userId }: { userId: string }) {
  const availablePlatforms = usePlatforms();
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [pagedCategories, setPagedCategories] = useState<string[]>([]);
  const [categoryTotal, setCategoryTotal] = useState(0);
  const [categoryPage, setCategoryPage] = useState(1);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [minDiscountPct, setMinDiscountPct] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setCategoriesLoading(true);
    api
      .getCategories(categoryPage - 1, CATEGORIES_PER_PAGE)
      .then((res) => {
        setPagedCategories(res.content ?? []);
        setCategoryTotal(res.totalElements ?? 0);
      })
      .catch(() => {
        setPagedCategories([]);
        setCategoryTotal(0);
      })
      .finally(() => setCategoriesLoading(false));
  }, [categoryPage]);

  useEffect(() => {
    setLoading(true);
    api
      .getPreferences(userId)
      .then((p) => {
        setPlatforms(p.preferredPlatforms ?? []);
        setCategories(p.preferredCategories ?? []);
        setMinDiscountPct(p.minDiscountAlertPct ?? 0);
      })
      .finally(() => setLoading(false));
  }, [userId]);

  const togglePlatform = (p: string) => setPlatforms((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]));
  const toggleCategory = (c: string) => setCategories((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));

  const categoryTotalPages = Math.ceil(categoryTotal / CATEGORIES_PER_PAGE);

  const save = () => {
    setSaving(true);
    setSaved(false);
    setError(null);
    api
      .savePreferences(userId, {
        preferredPlatforms: platforms,
        preferredCategories: categories,
        minDiscountAlertPct: minDiscountPct,
      })
      .then(() => setSaved(true))
      .catch(() => setError("Không lưu được cài đặt. Vui lòng thử lại."))
      .finally(() => setSaving(false));
  };

  if (loading) {
    return (
      <main className="screen">
        <div className="search-status" role="status">Đang tải cài đặt…</div>
      </main>
    );
  }

  return (
    <main className="screen">
      <section className="page-intro">
        <h2>Cài đặt</h2>
      </section>

      <Card className="settings-block">
        <h3>Sàn TMĐT ưa thích</h3>
        <p className="hint">Lưu các sàn bạn quan tâm để phục vụ cá nhân hóa; trang Tìm kiếm sẽ mặc định lọc theo các sàn này.</p>
        <div className="chips">
          {availablePlatforms.map((p) => (
            <Chip key={p} selected={platforms.includes(p)} onClick={() => togglePlatform(p)}>
              {p}
            </Chip>
          ))}
        </div>
      </Card>

      <Card className="settings-block">
        <h3>Danh mục ưa thích</h3>
        <p className="hint">Mục "Gợi ý cho bạn" ở Trang chủ sẽ ưu tiên hiển thị các danh mục này.</p>
        {categoryTotal === 0 && !categoriesLoading ? (
          <p className="hint">Chưa có danh mục nào.</p>
        ) : (
          <>
            <p className="hint">
              Đã chọn {categories.length.toLocaleString("vi-VN")} / {categoryTotal.toLocaleString("vi-VN")} danh mục.
            </p>
            <div className="chips">
              {pagedCategories.map((c) => (
                <Chip key={c} selected={categories.includes(c)} onClick={() => toggleCategory(c)}>
                  {c}
                </Chip>
              ))}
            </div>
            <Pagination page={categoryPage} totalPages={categoryTotalPages} pending={categoriesLoading} onChange={setCategoryPage} />
          </>
        )}
      </Card>

      <Card className="settings-block">
        <h3>Ngưỡng cảnh báo giảm giá</h3>
        <p className="hint">
          Chỉ nhận thông báo khi giá giảm ít nhất mức này so với giá bắt đầu theo dõi. Để 0 để nhận mọi mức giảm.
        </p>
        <div className="settings-input settings-input--field">
          <Input
            label="Phần trăm giảm giá tối thiểu"
            type="number"
            min={0}
            max={100}
            value={minDiscountPct}
            onChange={(e) => setMinDiscountPct(Math.min(100, Math.max(0, Number(e.target.value))))}
          />
          <span>%</span>
        </div>
      </Card>

      <div className="settings-save-row">
        <Button onClick={save} loading={saving}>Lưu thay đổi</Button>
        {saved && <span className="settings-saved" role="status">Đã lưu thay đổi.</span>}
        {error && <span className="settings-error" role="alert">{error}</span>}
      </div>
    </main>
  );
}
