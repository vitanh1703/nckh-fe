export default function PrivacyPage() {
  return (
    <main className="screen">
      <section className="page-intro">
        <h2>Chính sách bảo mật</h2>
        <p>Cập nhật lần cuối: 2026</p>
      </section>
      <div className="legal-content">
        <p>
          Cost thu thập tối thiểu thông tin cần thiết để vận hành dịch vụ: email khi bạn đăng ký/đăng nhập, và một mã
          định danh ẩn danh lưu trên trình duyệt khi bạn chưa đăng nhập (dùng cho wishlist, theo dõi giá, gợi ý cá
          nhân hoá). Khi đăng nhập, dữ liệu ẩn danh này được gộp vào tài khoản thật của bạn.
        </p>
        <p>
          Mật khẩu được lưu dưới dạng băm (hash), Cost không bao giờ lưu hoặc hiển thị mật khẩu dạng gốc. Nếu bạn đăng
          nhập bằng Google, Cost chỉ nhận email và tên hiển thị từ Google, không truy cập mật khẩu Google của bạn.
        </p>
        <p>
          Dữ liệu hành vi (lượt xem, tìm kiếm, tương tác sản phẩm) chỉ được dùng để cải thiện gợi ý sản phẩm cá nhân
          hoá, không chia sẻ cho bên thứ ba ngoài mục đích vận hành nghiên cứu của đề tài.
        </p>
      </div>
    </main>
  );
}
