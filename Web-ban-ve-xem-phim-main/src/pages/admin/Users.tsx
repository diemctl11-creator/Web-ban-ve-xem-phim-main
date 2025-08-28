import { useState, useEffect } from "react";
import { Plus, Edit, Trash, Search, X } from "lucide-react";
import api from "@/apis/api"; // axios instance

type User = {
  id?: string;
  username: string;
  fullName: string;
  email: string;
  phone: string;
  role: string;
};

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [filtered, setFiltered] = useState<User[]>([]);

  // Form cho Create + Update
  const [formUser, setFormUser] = useState<User>({
    username: "",
    fullName: "",
    email: "",
    phone: "",
    role: "",
  });

  const [isEditing, setIsEditing] = useState(false);

  // Load user list khi mở trang
  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const res = await api.get("/users");
      setUsers(res.data.data || []); // API trả ApiResponse -> lấy .data
      setFiltered(res.data.data || []);
    } catch (err) {
      console.error("Lỗi load users:", err);
    }
  };

  // Search
  const handleSearch = () => {
    if (!search.trim()) {
      setFiltered(users);
    } else {
      setFiltered(
        users.filter(
          (u) =>
            u.username.toLowerCase().includes(search.toLowerCase()) ||
            u.fullName.toLowerCase().includes(search.toLowerCase()) ||
            u.email.toLowerCase().includes(search.toLowerCase()) ||
            u.phone.includes(search) ||
            u.role.toLowerCase().includes(search.toLowerCase())
        )
      );
    }
  };

  // Thêm hoặc Cập nhật user
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isEditing && formUser.id) {
        // UPDATE
        const res = await api.put(`/users/${formUser.id}`, formUser);
        if (res.data.status === 200) {
          loadUsers();
          resetForm();
        }
      } else {
        // CREATE
        const res = await api.post("/users", formUser);
        if (res.data.status === 201) {
          loadUsers();
          resetForm();
        }
      }
    } catch (err) {
      console.error("Lỗi khi submit:", err);
      alert("Thao tác thất bại!");
    }
  };

  // Delete user
  const handleDelete = async (id?: string) => {
    if (!id) return;
    if (window.confirm("Bạn có chắc muốn xóa người dùng này?")) {
      try {
        await api.delete(`/users/${id}`);
        loadUsers();
      } catch (err) {
        console.error("Lỗi khi xóa:", err);
        alert("Xóa thất bại!");
      }
    }
  };

  // Chọn user để edit
  const handleEdit = (u: User) => {
    setFormUser(u);
    setIsEditing(true);
  };

  // Reset form
  const resetForm = () => {
    setFormUser({
      username: "",
      fullName: "",
      email: "",
      phone: "",
      role: "",
    });
    setIsEditing(false);
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold mb-4">Quản lý người dùng</h1>

      {/* Form thêm / sửa user */}
      <form
        onSubmit={handleSubmit}
        className="bg-white p-4 rounded-lg shadow mb-6 flex flex-wrap gap-4 items-center"
      >
        <input
          type="text"
          placeholder="Tên đăng nhập"
          value={formUser.username}
          onChange={(e) =>
            setFormUser({ ...formUser, username: e.target.value })
          }
          className="border p-2 rounded w-40"
          required
        />
        <input
          type="text"
          placeholder="Họ tên"
          value={formUser.fullName}
          onChange={(e) =>
            setFormUser({ ...formUser, fullName: e.target.value })
          }
          className="border p-2 rounded w-48"
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={formUser.email}
          onChange={(e) =>
            setFormUser({ ...formUser, email: e.target.value })
          }
          className="border p-2 rounded w-48"
          required
        />
        <input
          type="text"
          placeholder="SĐT"
          value={formUser.phone}
          onChange={(e) =>
            setFormUser({ ...formUser, phone: e.target.value })
          }
          className="border p-2 rounded w-40"
          required
        />
        <select
          value={formUser.role}
          onChange={(e) =>
            setFormUser({ ...formUser, role: e.target.value })
          }
          className="border p-2 rounded w-32"
          required
        >
          <option value="">-- Vai trò --</option>
          <option value="ADMIN">Admin</option>
          <option value="USER">User</option>
          <option value="STAFF">Staff</option>
        </select>

        <button
          type="submit"
          className={`${
            isEditing
              ? "bg-yellow-500 hover:bg-yellow-600"
              : "bg-green-500 hover:bg-green-600"
          } text-white px-4 py-2 rounded flex items-center gap-2`}
        >
          {isEditing ? (
            <>
              <Edit size={18} /> Cập nhật
            </>
          ) : (
            <>
              <Plus size={18} /> Thêm
            </>
          )}
        </button>

        {isEditing && (
          <button
            type="button"
            onClick={resetForm}
            className="bg-gray-400 hover:bg-gray-500 text-white px-4 py-2 rounded flex items-center gap-2"
          >
            <X size={18} /> Hủy
          </button>
        )}
      </form>

      {/* Search */}
      <div className="mb-4 flex gap-2">
        <input
          type="text"
          placeholder="Tìm kiếm người dùng..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border p-2 rounded flex-1"
        />
        <button
          onClick={handleSearch}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2"
        >
          <Search size={18} /> Tìm kiếm
        </button>
      </div>

      {/* Table */}
      <table className="w-full bg-white rounded-lg shadow overflow-hidden">
        <thead>
          <tr className="bg-gray-200 text-left">
            <th className="p-3">Tên đăng nhập</th>
            <th className="p-3">Họ tên</th>
            <th className="p-3">Email</th>
            <th className="p-3">SĐT</th>
            <th className="p-3">Vai trò</th>
            <th className="p-3 text-center">Hành động</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((u) => (
            <tr key={u.id} className="border-b hover:bg-gray-50">
              <td className="p-3">{u.username}</td>
              <td className="p-3">{u.fullName}</td>
              <td className="p-3">{u.email}</td>
              <td className="p-3">{u.phone}</td>
              <td className="p-3">{u.role}</td>
              <td className="p-3 text-center flex justify-center gap-3">
                <button
                  onClick={() => handleEdit(u)}
                  className="text-blue-500 hover:text-blue-700"
                >
                  <Edit size={18} />
                </button>
                <button
                  onClick={() => handleDelete(u.id)}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash size={18} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
