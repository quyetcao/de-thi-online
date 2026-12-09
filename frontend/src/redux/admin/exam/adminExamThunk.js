import { createAsyncThunk } from '@reduxjs/toolkit'

export const fetchExamQuestionsAdmin = createAsyncThunk(
  'examQuestionAdmin/fetchExamQuestionsAdmin',
  async (id, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token')

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/admin/exams/${id}/questions`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        return rejectWithValue(
          result.message || 'Không lấy được danh sách câu hỏi và đáp án'
        )
      }

      return result.data
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)


export const updateQuestionAdmin = createAsyncThunk(
  'examQuestionAdmin/updateQuestionAdmin',
  async ({ questionId, questionData }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token')

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/admin/questions/${questionId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(questionData),
        }
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        return rejectWithValue(
          result.message || 'Cập nhật câu hỏi thất bại'
        )
      }

      return result.data
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)



export const DeleteQuestionAdmin = createAsyncThunk(
  'examQuestionAdmin/deleteQuestionAdmin',
  async (questionId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/admin/questions/${questionId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        return rejectWithValue(
          result.message || 'Xóa câu hỏi thất bại'
        );
      }

      return result.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

