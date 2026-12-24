"use client";
export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
const [slug, setSlug] = useState<string>("");
useEffect(() => {
  const pathSlug = window.location.pathname.split("/").pop() || "";
  setSlug(pathSlug);
}, []);

import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useLanguage } from "@/lib/LanguageContext";
import {
  Calendar,
  MapPin,
  ArrowLeft,
  CheckCircle2,
  QrCode,
  Users,
} from "lucide-react";

export default function TourDetailPage() {
  const { slug } = useParams();
  const { lang } = useLanguage();
  const [tour, setTour] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [travelDate, setTravelDate] = useState("");
  const [adults, setAdults] = useState(1);
  const [childrenCount, setChildrenCount] = useState(0);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState<any>(null);

  const labels = {
    vi: {
      back: "Quay lại danh sách tour",
      itinerary: "Lịch trình chi tiết",
      day: "Ngày",
      bookTitle: "Đặt Tour Trực Tuyến",
      fullName: "Họ và tên khách hàng *",
      phone: "Số điện thoại / Zalo / WeChat *",
      email: "Email nhận xác nhận",
      date: "Ngày khởi hành dự kiến *",
      adults: "Người lớn (100%)",
      children: "Trẻ em (70%)",
      notes: "Ghi chú thêm (Visa, ăn chay...)",
      total: "Tổng thanh toán:",
      submit: "Xác nhận Đặt Tour & Lấy mã QR",
      successTitle: "Đặt tour thành công!",
      successSub: "Quét mã QR bên dưới để kiểm tra mã đơn & thanh toán cọc.",
      bookingCode: "Mã đơn hàng:",
    },
    en: {
      back: "Back to all tours",
      itinerary: "Detailed Itinerary",
      day: "Day",
      bookTitle: "Book This Tour Online",
      fullName: "Full Name *",
      phone: "Phone / WhatsApp / WeChat *",
      email: "Email Address",
      date: "Departure Date *",
      adults: "Adults (100%)",
      children: "Children (70%)",
      notes: "Special requests (Visa, dietary...)",
      total: "Total Amount:",
      submit: "Confirm Booking & Get QR Code",
      successTitle: "Booking Confirmed!",
      successSub: "Scan the QR code below to verify your booking & deposit.",
      bookingCode: "Booking ID:",
    },
    zh: {
      back: "返回旅游路线列表",
      itinerary: "详细行程安排",
      day: "第",
      bookTitle: "在线预订旅游",
      fullName: "客户姓名 *",
      phone: "联系电话 / 微信 *",
      email: "电子邮箱",
      date: "预计出发日期 *",
      adults: "成人 (全价)",
      children: "儿童 (7折)",
      notes: "备注信息（签证、饮食要求等）",
      total: "总计金额：",
      submit: "确认预订并生成付款码",
      successTitle: "预订成功！",
      successSub: "请扫描下方二维码核对订单信息并支付定金。",
      bookingCode: "订单编号：",
    },
  }[lang];

  useEffect(() => {
    async function loadTour() {
      const { data } = await supabase
        .from("tours")
        .select("*")
        .eq("slug", slug)
        .single();
      if (data) setTour(data);
      setLoading(false);
    }
    if (slug) loadTour();
  }, [slug]);

  if (loading)
    return (
      <div className="p-12 text-center text-slate-500">
        Đang tải thông tin tour...
      </div>
    );
  if (!tour)
    return (
      <div className="p-12 text-center text-red-600">
        Không tìm thấy tour này!
      </div>
    );

  const title = tour[`title_${lang}`] || tour.title_vi;
  const description = tour[`description_${lang}`] || tour.description_vi;
  const itinerary = tour[`itinerary_${lang}`] || tour.itinerary_vi || [];
  const totalPrice = Number(tour.price_vnd) * (adults + childrenCount * 0.7);
  const qrImgUrl =
    "https://api.qrserver" +
    ".com/v1/create-qr-code/?size=200x200&data=" +
    encodeURIComponent(
      `VIET-TRUNG TRAVEL | DON: ${bookingSuccess?.id?.slice(0, 6).toUpperCase()} | TIEN: ${totalPrice} VND`,
    );

  async function handleBooking(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const { data, error } = await supabase
      .from("bookings")
      .insert([
        {
          tour_id: tour.id,
          customer_name: name,
          customer_phone: phone,
          customer_email: email,
          travel_date: travelDate,
          adults,
          children: childrenCount,
          total_price: totalPrice,
          notes,
          status: "pending",
        },
      ])
      .select()
      .single();

    setSubmitting(false);
    if (!error && data) setBookingSuccess(data);
    else alert("Có lỗi khi đặt tour!");
  }
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-slate-600 hover:text-red-600 mb-6 font-medium"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{labels.back}</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <img
            src={tour.image_url}
            alt={title}
            className="w-full h-80 md:h-96 object-cover rounded-2xl shadow-md"
          />
          <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-100 space-y-4">
            <div className="flex flex-wrap gap-4 text-sm text-slate-600 font-medium">
              <span className="flex items-center gap-1.5 bg-red-50 text-red-700 px-3 py-1 rounded-full">
                <Calendar className="w-4 h-4" /> {tour.duration_days}{" "}
                {lang === "zh" ? "天" : lang === "en" ? "days" : "ngày"}
              </span>
              <span className="flex items-center gap-1.5 bg-amber-50 text-amber-800 px-3 py-1 rounded-full">
                <MapPin className="w-4 h-4" /> {tour.departure_location}
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900">
              {title}
            </h1>
            <p className="text-slate-600 leading-relaxed">{description}</p>
          </div>

          <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-100 space-y-6">
            <h2 className="text-xl font-bold text-slate-900 border-b pb-3">
              {labels.itinerary}
            </h2>
            <div className="space-y-4">
              {itinerary.map((item: any, idx: number) => (
                <div key={idx} className="border-l-4 border-red-600 pl-4 py-1">
                  <h3 className="font-bold text-slate-900">
                    {labels.day} {item.day}
                    {lang === "zh" ? "天" : ""}: {item.title}
                  </h3>
                  <p className="text-slate-600 text-sm mt-1">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200 sticky top-24">
            {bookingSuccess ? (
              <div className="text-center space-y-4 py-4">
                <CheckCircle2 className="w-14 h-14 text-green-600 mx-auto" />
                <h3 className="text-xl font-bold text-slate-900">
                  {labels.successTitle}
                </h3>
                <p className="text-sm text-slate-600">{labels.successSub}</p>
                <div className="bg-slate-50 p-3 rounded-xl text-xs font-mono text-slate-700 border">
                  {labels.bookingCode}{" "}
                  {bookingSuccess.id.slice(0, 8).toUpperCase()}
                </div>
                <div className="p-3 bg-white border rounded-xl inline-block shadow-sm">
                  <img
                    src={qrImgUrl}
                    alt="QR Payment"
                    className="w-52 h-52 mx-auto"
                  />
                  <div className="flex items-center justify-center gap-1 text-xs text-slate-500 mt-2">
                    <QrCode className="w-3.5 h-3.5" /> QR Auto Payment
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBooking} className="space-y-4">
                <div className="border-b pb-3">
                  <h2 className="text-xl font-bold text-slate-900">
                    {labels.bookTitle}
                  </h2>
                  <p className="text-2xl font-extrabold text-red-600 mt-1">
                    {Number(tour.price_vnd).toLocaleString("vi-VN")} ₫
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {labels.fullName}
                  </label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {labels.phone}
                  </label>
                  <input
                    required
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {labels.email}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {labels.date}
                  </label>
                  <input
                    required
                    type="date"
                    value={travelDate}
                    onChange={(e) => setTravelDate(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" /> {labels.adults}
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={adults}
                      onChange={(e) => setAdults(Number(e.target.value))}
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {labels.children}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={childrenCount}
                      onChange={(e) => setChildrenCount(Number(e.target.value))}
                      className="w-full px-3 py-2 border rounded-lg text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {labels.notes}
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div className="bg-slate-50 p-3 rounded-xl flex justify-between items-center border">
                  <span className="text-sm font-semibold text-slate-700">
                    {labels.total}
                  </span>
                  <span className="text-lg font-extrabold text-red-600">
                    {totalPrice.toLocaleString("vi-VN")} ₫
                  </span>
                </div>
                <button
                  disabled={submitting}
                  type="submit"
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl shadow transition disabled:opacity-50"
                >
                  {submitting ? "Đang xử lý..." : labels.submit}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
