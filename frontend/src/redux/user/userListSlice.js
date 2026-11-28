import { createSlice } from '@reduxjs/toolkit'
import { fetchAllUser } from './userThunk'

const initialState = {
  items: [],
  loading: false,
  error: null,
}

const userListSlice = createSlice({
  name: 'listUser',
  initialState,
  reducers: {},

  extraReducers: (builder) => {
    builder
      // Khi bắt đầu gọi API
      .addCase(fetchAllUser.pending, (state) => {
        state.loading = true
        state.error = null
      })

      // Khi gọi API thành công
      .addCase(fetchAllUser.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
      })

      // Khi gọi API thất bại
      .addCase(fetchAllUser.rejected, (state, action) => {
        state.loading = false
        state.error =
          action.payload || 'Không thể thông tin người dùng'
      })
  },
})

export default userListSlice.reducer