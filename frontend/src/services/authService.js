// Lab 5: tài khoản giả lập để làm nghiệp vụ, chưa có xác thực/phân quyền thật.
const mockUsers = {
  Client: { id: 1, customerId: 1, username: "customer", fullName: "Khách hàng Lab 5", name: "Khách hàng Lab 5", role: "Client", initials: "KH" },
  Admin: { id: 1, username: "admin", fullName: "Quản trị viên", name: "Quản trị viên", role: "Admin", initials: "QT" },
};
export const getCurrentUser = (role = "Client") => mockUsers[role] || mockUsers.Client;
