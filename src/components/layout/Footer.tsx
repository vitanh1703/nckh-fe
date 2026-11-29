import type { NavFn } from "../../types";

export default function Footer({ nav }: { nav: NavFn }) {
  return (
    <footer className="footer">
      <div className="footer-main">
      <section className="footer-brand" aria-label="Cost">
        <div className="footer-brand-row"><b className="brand-mark">C</b><b>Cost</b></div>
        <p>Nền tảng so sánh giá và khám phá sản phẩm thông minh, dữ liệu thật từ Tiki, Lazada và các chuỗi điện tử.</p>
      </section>
      <nav className="footer-group" aria-label="Khám phá">
        <h2>Khám phá</h2>
        <button className="text-link" type="button" onClick={() => nav("search")}>
          Sản phẩm
        </button>
        <button className="text-link" type="button" onClick={() => nav("compare")}>
          So sánh
        </button>
        <button className="text-link" type="button" onClick={() => nav("deals")}>
          Giá tốt hôm nay
        </button>
      </nav>
      <nav className="footer-group" aria-label="Hỗ trợ">
        <h2>Hỗ trợ</h2>
        <button className="text-link" type="button" onClick={() => nav("about")}>
          Giới thiệu
        </button>
        <button className="text-link" type="button" onClick={() => nav("history")}>
          Theo dõi & cảnh báo giá
        </button>
        <button className="text-link" type="button" onClick={() => nav("settings")}>
          Cài đặt tài khoản
        </button>
      </nav>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Cost</span>
      </div>
    </footer>
  );
}
