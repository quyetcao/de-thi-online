
import { createSlice } from '@reduxjs/toolkit'

import {
  fetchExamQuestionsAdmin,
  updateQuestionAdmin,
} from './adminExamThunk'

const examQuestionAdminSlice = createSlice({
  name: 'examQuestionAdmin',

  initialState: {
    exam: null,
    questions: [],
    loading: false,
    updating: false,
    error: null,
  },

  reducers: {
    clearExamQuestionsAdmin: (state) => {
      state.exam = null
      state.questions = []
      state.loading = false
      state.updating = false
      state.error = null
    },
  },

  extraReducers: (builder) => {
    builder

      // LẤY DANH SÁCH CÂU HỎI
      .addCase(fetchExamQuestionsAdmin.pending, (state) => {
        state.loading = true
        state.error = null
      })

      .addCase(fetchExamQuestionsAdmin.fulfilled, (state, action) => {
        state.loading = false
        state.exam = action.payload.exam
        state.questions = action.payload.questions
      })

      .addCase(fetchExamQuestionsAdmin.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })

      // CẬP NHẬT CÂU HỎI
      .addCase(updateQuestionAdmin.pending, (state) => {
        state.updating = true
        state.error = null
      })

      .addCase(updateQuestionAdmin.fulfilled, (state) => {
        state.updating = false
      })

      .addCase(updateQuestionAdmin.rejected, (state, action) => {
        state.updating = false
        state.error = action.payload
      })
  },
})

export const { clearExamQuestionsAdmin } =
  examQuestionAdminSlice.actions

export default examQuestionAdminSlice.reducer
