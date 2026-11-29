import { configureStore } from '@reduxjs/toolkit'

import sectorReducer from './sectors/sectorSlice'
import levelReducer from './levels/levelSlice'
import examReducer from './exams/examSlice'
import examDetailReducer from './exams/examDetailSlice'
import examQuestionReducer from './exams/examQuestionSlice'
import examAttemptReducer from './exams/examAttemptSlice'
import examAttemptDetailReducer
  from "./exams/examAttemptDetailSlice";
import userAttemptHistoryReducers from "./user/userSlice"
import userListReducers from "./user/userListSlice"
import examQuestionAdminReducer from "./admin/exam/adminExamSlice"

const store = configureStore({
  reducer: {
    sectors: sectorReducer,
    levels: levelReducer,
    exams: examReducer,
    examDetail: examDetailReducer,
    examQuestion: examQuestionReducer,
    examAttempt: examAttemptReducer,
    examAttemptDetail: examAttemptDetailReducer,
    userAttemptHistory:userAttemptHistoryReducers,
    listUser:userListReducers,
    // Admin 
    examQuestionAdmin: examQuestionAdminReducer, 
  },
})

export default store
