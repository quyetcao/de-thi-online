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