import { createAsyncThunk } from '@reduxjs/toolkit'
import { deleteUserById, getAllUser, getInfoAllExamByUserID } from '../../services/userApi'

export const fetchExamHistory = createAsyncThunk(
  'users/fetchExamHistory',
  async (_, { rejectWithValue }) => {
    try {
      const examHistory = await getInfoAllExamByUserID()

      return examHistory
    } catch (error) {
      return rejectWithValue(
        error.message || 'Không thể lấy lịch sử thi'
      )
    }
  }
)

export const fetchAllUser = createAsyncThunk(
  'users/fetchAllUser',
  async (_, { rejectWithValue }) => {
    try {
      const listUserAll = await getAllUser()

      return listUserAll
    } catch (error) {
      return rejectWithValue(
        error.message || 'Không thể lấy toàn bộ người dùng'
      )
    }
  }
)

export const deleteUser = createAsyncThunk(
  'users/deleteUser',
  async (userId, { rejectWithValue }) => {
    try {
      const result = await deleteUserById(userId);

      return result.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Không thể xóa người dùng'
      );
    }
  }
);

export const updateUser = createAsyncThunk(
  'users/updateUser',
  async (userData, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');

      const { id, ...data } = userData;

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/users/${id}/update`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(data),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        return rejectWithValue(
          result.message || 'Cập nhật người dùng thất bại'
        );
      }

      return result.data;

    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
)