import InfoBlock from "../components/common/InfoBlock";
import InfoCard from "../components/common/InfoCard";

export default function AboutPage() {
  return (
    <main className="screen">
      <section className="page-intro">
        <h2>Cost</h2>
        <p>
          Nền tảng so sánh giá và khám phá sản phẩm thông minh — dữ liệu giá thật từ Tiki, Lazada và các chuỗi điện tử, xử lý qua Apache
          Spark và gợi ý cá nhân hoá bằng mô hình ALS.
        </p>
      </section>
      <div className="feature-grid">
        <InfoCard icon="⌕" title="Tìm kiếm & lọc sản phẩm" text="Lọc theo sàn, danh mục, khoảng giá và đánh giá." />
        <InfoCard icon="▦" title="So sánh nhiều sàn" text="Đặt các lựa chọn cạnh nhau để chọn nơi mua tốt nhất." />
        <InfoCard icon="⌁" title="Theo dõi biến động giá" text="Lưu lại lịch sử giá và nhận cảnh báo khi giá giảm." />
        <InfoCard icon="☆" title="Gợi ý cá nhân hoá" text="Đề xuất sản phẩm dựa trên hành vi và sở thích của bạn." />
      </div>
      <div className="lower-grid">
        <InfoBlock
          title="Đề tài Nghiên cứu Khoa học"
          text="Nghiên cứu nền tảng Big Data mã nguồn mở Apache Spark và kỹ thuật Máy học ứng dụng trong thương mại điện tử — thu thập, xử lý dữ liệu và hỗ trợ ra quyết định mua sắm."
        />
        <InfoBlock
          title="Dữ liệu minh bạch"
          text="Toàn bộ giá, đánh giá và lịch sử hiển thị trên trang đều lấy trực tiếp từ API backend, không có số liệu dàn dựng."
        />
      </div>
    </main>
  );
}
