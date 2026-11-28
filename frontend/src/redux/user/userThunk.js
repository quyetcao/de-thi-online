import { createAsyncThunk } from '@reduxjs/toolkit'
import { getAllUser, getInfoAllExamByUserID } from '../../services/userApi'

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