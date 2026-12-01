<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <h1 class="text-2xl font-bold border-b border-[#DEC9AE] pb-3">Giới thiệu Thư viện</h1>

    <section class="biscuit-card p-6 space-y-3 text-sm leading-relaxed text-[#533B22]">
      <h2 class="text-base font-semibold text-[#3E2C1C]">Mục tiêu hoạt động</h2>
      <p>
        Hệ thống Quản lý Mượn Sách giúp độc giả tra cứu tài liệu trực tuyến, kiểm tra số lượng sách còn sẵn theo thời gian thực, đặt yêu cầu mượn sách và theo dõi lịch sử giao dịch một cách minh bạch.
      </p>
    </section>

    <section class="biscuit-panel p-6 space-y-3 text-sm">
      <h2 class="text-base font-semibold text-[#3E2C1C]">Quy định mượn trả cơ bản</h2>
      <ul class="list-disc pl-5 space-y-1.5 text-[#533B22]">
        <li>Số lượng sách tối đa mỗi độc giả được phép giữ cùng lúc: <strong>{{ settings.gioiHanSachMuon }} cuốn</strong>.</li>
        <li>Thời hạn mượn mặc định cho mỗi phiếu: <strong>{{ settings.thoiGianMuonToiDa }} ngày</strong>.</li>
        <li>Mức phí phạt trễ hạn áp dụng: <strong>{{ formatCurrency(settings.phiPhatTreHan) }}/ngày</strong>.</li>
        <li>Điểm uy tín tối thiểu để đăng ký mượn sách mới: <strong>{{ settings.diemUyTinToiThieu }} điểm</strong>.</li>
        <li>Gia hạn tối đa <strong>{{ settings.soLanGiaHanToiDa }} lần</strong> (mỗi lần thêm {{ settings.soNgayGiaHan }} ngày) trước khi đến hạn trả.</li>
      </ul>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import http from '../api/http';
import { formatCurrency } from '../utils/format';

const settings = ref({
  thoiGianMuonToiDa: 14,
  gioiHanSachMuon: 5,
  phiPhatTreHan: 5000,
  diemUyTinToiThieu: 50,
  soNgayGiaHan: 7,
  soLanGiaHanToiDa: 2
});

onMounted(async () => {
  const { data } = await http.get('/settings');
  settings.value = data;
});
</script>
