export const formatCurrency = (value) => {
  const num = Number(value) || 0;
  return `${num.toLocaleString('vi-VN')} đ`;
};

export const formatDate = (value) => {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('vi-VN');
};

export const formatDateInput = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
};

export const resolveImageUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return path;
};

export const borrowStatusLabel = (status) => {
  const map = {
    CHO_DUYET: 'Chờ duyệt',
    DANG_MUON: 'Đang mượn',
    DA_TRA: 'Đã trả',
    DA_HUY: 'Đã hủy'
  };
  return map[status] || status;
};

export const borrowStatusClass = (status) => {
  const map = {
    CHO_DUYET: 'bg-[#F3E3C3] text-[#7C5819] border-[#DEC493]',
    DANG_MUON: 'bg-[#E2EDD9] text-[#2F5B27] border-[#BBD0AA]',
    DA_TRA: 'bg-[#EFE0CA] text-[#533B22] border-[#D6B78E]',
    DA_HUY: 'bg-[#F3D9D4] text-[#8A2E26] border-[#DFB3AB]'
  };
  return map[status] || 'bg-[#EFE0CA] text-[#3E2C1C] border-[#DEC9AE]';
};

export const renewalStatusLabel = (status) => {
  const map = {
    KHONG: 'Chưa yêu cầu',
    CHO_DUYET_GIA_HAN: 'Chờ duyệt gia hạn',
    DA_GIA_HAN: 'Đã gia hạn',
    TU_CHOI_GIA_HAN: 'Từ chối gia hạn'
  };
  return map[status] || status;
};
