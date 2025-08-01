
import { configureStore } from '@reduxjs/toolkit'
import zohoReducer from '../features/zoho/zohoSlice'
export const store = configureStore({
  reducer: {
    zoho: zohoReducer,
  },
})

// Infer types for TypeScript
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
