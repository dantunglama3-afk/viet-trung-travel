"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  PlusCircle,
  Trash2,
  CheckCircle,
  Clock,
  XCircle,
  Lock,
  LayoutDashboard,
} from "lucide-react";

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [activeTab, setActiveTab] = useState<"bookings" | "tours">("bookings");

  const [bookings, setBookings] = useState<any[]>([]);
  const [tours, setTours] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [titleVi, setTitleVi] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [titleZh, setTitleZh] = useState("");
  const [category, setCategory] = useState("vn-to-cn");
  const [days, setDays] = useState(4);
  const [price, setPrice] = useState(8500000);
  const [departure, setDeparture] = useState("Hà Nội");
  const [imageUrl, setImageUrl] = useState("https://unsplash.com");
  const [descVi, setDescVi] = useState("");

  async function fetchData() {
    setLoading(true);
    const [bRes, tRes] = await Promise.all([
      supabase
        .from("bookings")
        .select("*, tours(title_vi)")
        .order("created_at", { ascending: false }),
      supabase
        .from("tours")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);
    if (bRes.data) setBookings(bRes.data);
    if (tRes.data) setTours(tRes.data);
    setLoading(false);
  }

  useEffect(() => {
    if (isAuthenticated) fetchData();
  }, [isAuthenticated]);

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (password === "lamdan2006") setIsAuthenticated(true);
    else
      alert("Sai mật khẩu quản trị! Bạn không có quyền truy cập khu vực này.");
  }

  async function updateBookingStatus(id: string, status: string) {
    await supabase.from("bookings").update({ status }).eq("id", id);
    fetchData();
  }

  async function handleAddTour(e: React.FormEvent) {
    e.preventDefault();
    const slug =
      titleVi
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") +
      "-" +
      Date.now().toString().slice(-4);
    const { error } = await supabase.from("tours").insert([
      {
        slug,
        category,
        title_vi: titleVi,
        title_en: titleEn || titleVi,
        title_zh: titleZh || titleVi,
        description_vi: descVi,
        description_en: descVi,
        description_zh: descVi,
        duration_days: days,
        price_vnd: price,
        departure_location: departure,
        image_url: imageUrl,
        itinerary_vi: [{ day: 1, title: "Ngày khởi hành", detail: descVi }],
        itinerary_en: [{ day: 1, title: "Departure Day", detail: descVi }],
        itinerary_zh: [{ day: 1, title: "出发日", detail: descVi }],
      },
    ]);
    if (!error) {
      alert("Thêm tour mới thành công!");
      setTitleVi("");
      setTitleEn("");
      setTitleZh("");
      setDescVi("");
      fetchData();
    } else alert("Lỗi: " + error.message);
  }

  async function handleDeleteTour(id: string) {
    if (!confirm("Xóa tour này?")) return;
    await supabase.from("tours").delete().eq("id", id);
    fetchData();
  }
  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <form
          onSubmit={handleLogin}
          className="bg-white p-8 rounded-2xl shadow-lg border max-w-md w-full space-y-5"
        >
          <div className="text-center space-y-2">
            <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              Đăng Nhập Quản Trị
            </h1>
            <p className="text-xs text-slate-500">
              Mật khẩu đồ án: <b>admin123</b>
            </p>
          </div>
          <input
            type="password"
            placeholder="Nhập mật khẩu..."
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 border rounded-xl text-sm"
            required
          />
          <button
            type="submit"
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl"
          >
            Vào Quản Trị
          </button>
        </form>
      </div>
    );
  }

  const totalRevenue = bookings
    .filter((b) => b.status === "paid" || b.status === "confirmed")
    .reduce((sum, b) => sum + Number(b.total_price), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <LayoutDashboard className="w-6 h-6 text-red-600" /> Bảng Điều Khiển
          Admin
        </h1>
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab("bookings")}
            className={`px-4 py-2 rounded-lg font-semibold text-sm ${activeTab === "bookings" ? "bg-red-600 text-white" : "bg-white border"}`}
          >
            Đơn Đặt Tour ({bookings.length})
          </button>
          <button
            onClick={() => setActiveTab("tours")}
            className={`px-4 py-2 rounded-lg font-semibold text-sm ${activeTab === "tours" ? "bg-red-600 text-white" : "bg-white border"}`}
          >
            Danh Sách Tour ({tours.length})
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border shadow-sm">
          <p className="text-sm text-slate-500">Tổng Tour</p>
          <p className="text-3xl font-extrabold mt-1">{tours.length}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border shadow-sm">
          <p className="text-sm text-slate-500">Tổng Lượt Đặt</p>
          <p className="text-3xl font-extrabold text-amber-600 mt-1">
            {bookings.length}
          </p>
        </div>
        <div className="bg-white p-6 rounded-2xl border shadow-sm">
          <p className="text-sm text-slate-500">Doanh Thu Xác Nhận</p>
          <p className="text-3xl font-extrabold text-green-600 mt-1">
            {totalRevenue.toLocaleString("vi-VN")} ₫
          </p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-10">Đang tải...</div>
      ) : activeTab === "bookings" ? (
        <div className="bg-white rounded-2xl border shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b text-xs uppercase text-slate-600">
                <th className="p-4">Khách hàng</th>
                <th className="p-4">Tour</th>
                <th className="p-4">Ngày đi</th>
                <th className="p-4">Tổng tiền</th>
                <th className="p-4">Trạng thái</th>
                <th className="p-4">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y text-sm">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50">
                  <td className="p-4">
                    <div className="font-bold">{b.customer_name}</div>
                    <div className="text-xs text-slate-500">
                      {b.customer_phone}
                    </div>
                  </td>
                  <td className="p-4 font-medium max-w-xs">
                    {b.tours?.title_vi}
                  </td>
                  <td className="p-4 text-xs">
                    <div>{b.travel_date}</div>
                    <div>
                      {b.adults} NL, {b.children} TE
                    </div>
                  </td>
                  <td className="p-4 font-bold text-red-600">
                    {Number(b.total_price).toLocaleString("vi-VN")} ₫
                  </td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100">
                      {b.status}
                    </span>
                  </td>
                  <td className="p-4 flex gap-2">
                    <button
                      onClick={() => updateBookingStatus(b.id, "confirmed")}
                      className="p-1.5 bg-blue-50 text-blue-600 rounded"
                    >
                      <Clock className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => updateBookingStatus(b.id, "paid")}
                      className="p-1.5 bg-green-50 text-green-600 rounded"
                    >
                      <CheckCircle className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => updateBookingStatus(b.id, "cancelled")}
                      className="p-1.5 bg-red-50 text-red-600 rounded"
                    >
                      <XCircle className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {bookings.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    Chưa có đơn đặt tour nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <form
            onSubmit={handleAddTour}
            className="bg-white p-6 rounded-2xl border shadow-sm space-y-4"
          >
            <h2 className="text-lg font-bold flex items-center gap-2 border-b pb-3">
              <PlusCircle className="w-5 h-5 text-red-600" /> Thêm Tour Mới (3
              Ngôn Ngữ)
            </h2>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Tuyến du lịch
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              >
                <option value="vn-to-cn">Việt Nam ➔ Trung Quốc</option>
                <option value="cn-to-vn">Trung Quốc ➔ Việt Nam</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Tên Tour (Tiếng Việt) *
              </label>
              <input
                required
                value={titleVi}
                onChange={(e) => setTitleVi(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Tên Tour (Tiếng Anh)
              </label>
              <input
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Tên Tour (Tiếng Trung)
              </label>
              <input
                value={titleZh}
                onChange={(e) => setTitleZh(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Số ngày
                </label>
                <input
                  type="number"
                  min={1}
                  value={days}
                  onChange={(e) => setDays(Number(e.target.value))}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Giá vé (VNĐ)
                </label>
                <input
                  type="number"
                  min={0}
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Điểm khởi hành
              </label>
              <input
                required
                value={departure}
                onChange={(e) => setDeparture(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Link hình ảnh
              </label>
              <input
                required
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Mô tả (Tiếng Việt)
              </label>
              <textarea
                rows={2}
                value={descVi}
                onChange={(e) => setDescVi(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-xl text-sm"
            >
              Lưu Tour Mới
            </button>
          </form>

          <div className="lg:col-span-2 space-y-4">
            {tours.map((t) => (
              <div
                key={t.id}
                className="bg-white p-4 rounded-2xl border shadow-sm flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={t.image_url}
                    alt={t.title_vi}
                    className="w-20 h-20 rounded-xl object-cover"
                  />
                  <div>
                    <h3 className="font-bold text-sm">{t.title_vi}</h3>
                    <p className="text-xs text-slate-500">{t.title_zh}</p>
                    <p className="text-sm font-extrabold text-red-600 mt-1">
                      {Number(t.price_vnd).toLocaleString("vi-VN")} ₫ •{" "}
                      {t.duration_days} ngày
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteTour(t.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
