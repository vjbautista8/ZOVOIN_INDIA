import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'


// Interfaces for Zoho Response and API
interface ZohoResponse {
  [key: string]: any
}

interface LoginUserResult {
  stateName: string
  response: ZohoResponse
}

interface LoginUserParams {
  stateName: string
}
const initialState: ZohoResponse = {
  CURRENT_USER: null,
  loading: false,
  REFRESH:0
}

interface ZohoCreatorAPI {
  UTIL: {
    getInitParams: () => Promise<any>
    getQueryParams: () => Promise<any>
    getWidgetParams: () => Promise<any>
  }
  API: {
    getAllRecords: (config: {
      appName: string
      reportName: string
      page?: number
      pageSize?: number
      criteria?: string
    }) => Promise<any>
    deleteRecord: (config: {
      appName: string
      reportName: string
      criteria: string
    }) => Promise<any>
    addRecord: (config: {
      appName: string
      formName: string
      data: Record<string, any>
    }) => Promise<any>
    getRecordById: (config: {
      appName: string
      reportName: string
      id: string
    }) => Promise<any>
    updateRecord: (config: {
      appName: string
      reportName: string
      data: Record<string, any>
      id: string
    }) => Promise<any>
    invokeCustomApi: (config: {
      api_name: string
      http_method: string
      content_type?: string
      payload?: object
      public_key?: string
      identifier: string
      query_params?: string
    }) => Promise<any>
    uploadFile: (config: {
      appName: string
      reportName: string
      id: string
      fieldName: string
      file: File
    }) => Promise<any>
  }
}

interface ZohoCustomApiConfig {
  api_name: string
  http_method: string
  content_type?: string
  payload?: object
  public_key?: string
  identifier: string
  query_params?: string
}

interface AddRecordProps {
  appName: string
  formName: string
  formData: object
}

interface DeleteRecordProps {
  appName: string
  reportName: string
  criteria: string
}

interface GetRecordByIdProps {
  appName: string
  reportName: string
  id: string
}

interface UpdateRecordProps {
  appName: string
  reportName: string
  id: string
  data: object
}

interface GetAllRecordProps {
  appName: string
  reportName: string
  page?: number
  pageSize?: number
  criteria?: string
}

interface UploadFileProps {
  appName: string
  reportName: string
  id: string
  fieldName: string
  file: File
}
// Helper to get Zoho Creator instance
const getZohoCreator = (): ZohoCreatorAPI => {
  if (!window.ZOHO || !window.ZOHO.CREATOR) {
    throw new Error('ZOHO Creator API is not initialized.')
  }
  return window.ZOHO.CREATOR
}




export const initializeUser = createAsyncThunk<
  LoginUserResult,
  LoginUserParams,
  { rejectValue: any }
>('zoho/initializeUser', async (params, thunkAPI) => {
  try {
    const { stateName } = params
    const zoho = getZohoCreator()
    const response = await zoho.UTIL.getInitParams()
    console.log('STORE initializeUser', response)

    return { stateName, response: response as ZohoResponse }
  } catch (error: any) {
    console.error('Error initializing user:', error)
    return thunkAPI.rejectWithValue(error.response || error.message)
  }
})

export const getWidgetParams = createAsyncThunk<
  LoginUserResult,
  LoginUserParams,
  { rejectValue: any }
>('zoho/getWidgetParams', async (params, thunkAPI) => {
  try {
    const { stateName } = params
    const zoho = getZohoCreator()
    const response = await zoho.UTIL.getWidgetParams()
    console.log('STORE getWidgetParams', response)
    return { stateName, response: response as ZohoResponse }
  } catch (error: any) {
    console.error('Error initializing getWidgetParams:', error)
    return thunkAPI.rejectWithValue(error.response || error.message)
  }
})
export const getQueryParams = createAsyncThunk<
  LoginUserResult,
  LoginUserParams,
  { rejectValue: any }
>('zoho/getQueryParams', async (params, thunkAPI) => {
  try {
    const { stateName } = params
    const zoho = getZohoCreator()
    const response = await zoho.UTIL.getQueryParams()
console.log('STORE getQueryParams', response)
    return { stateName, response: response as ZohoResponse }
  } catch (error: any) {
    console.error('Error initializing getQueryParams:', error)
    return thunkAPI.rejectWithValue(error.response || error.message)
  }
})


export const invokeCustomApi = createAsyncThunk(
  'zoho/invokeCustomApi',
  async (config: ZohoCustomApiConfig, { rejectWithValue }) => {
    try {
      const zoho = getZohoCreator();
      const response = await zoho.API.invokeCustomApi(config)
      return response
    } catch (error: any) {
      return rejectWithValue(error?.message || error)
    }
  }
)


export const addRecord = createAsyncThunk(
  'zoho/addRecord',
  async (config: AddRecordProps, { rejectWithValue }) => {
    try {
      const zoho = getZohoCreator()
      console.log("CONFIG!", config)
      const configData = {
        appName: config?.appName,
        formName: config?.formName,
        data: config?.formData,
      }
      
      console.log('CONFIG_DATA!', configData)
      const response = await zoho.API.addRecord(configData)
      return response
    } catch (error: any) {
      return rejectWithValue(error?.message || error)
    }
  }
)

export const updateRecord = createAsyncThunk(
  'zoho/updateRecord',
  async (config: UpdateRecordProps, { rejectWithValue }) => {
    try {
      const zoho = getZohoCreator()
      console.log('CONFIG!', config)
      const configData = {
        appName: config?.appName,
        reportName: config?.reportName,
        id: config?.id,
        data: { data: config?.data },
      }

      console.log('CONFIG_DATA!', configData)
      const response = await zoho.API.updateRecord(configData)
      return response
    } catch (error: any) {
      return rejectWithValue(error?.message || error)
    }
  }
)

export const getAllRecords = createAsyncThunk(
  'zoho/getAllRecords',
  async (config: GetAllRecordProps, { rejectWithValue }) => {
    try {
      const zoho = getZohoCreator()
      console.log('CONFIG!', config)
      // const formData = {
      //   data: {
      //     Course_Title: 'A simple one line text',
      //   },
      // }
      const configData = {
        appName: config?.appName,
        reportName: config?.reportName,
        criteria: config?.criteria,
        page: config?.page,
        pageSize: config?.pageSize,
      }

      console.log('CONFIG_DATA!', configData)
      const response = await zoho.API.getAllRecords(configData)
      return response
    } catch (error: any) {
      return rejectWithValue(error?.message || error)
    }
  }
)

export const deleteRecord = createAsyncThunk(
  'zoho/deleteRecord',
  async (config: DeleteRecordProps, { rejectWithValue }) => {
    try {
      const zoho = getZohoCreator()
      console.log('CONFIG!', config)
      const configData = {
        appName: config?.appName,
        reportName: config?.reportName,
        criteria: config?.criteria,
      }

      console.log('CONFIG_DATA! DELETE', configData)
      const response = await zoho.API.deleteRecord(configData)
      return response
    } catch (error: any) {
      return rejectWithValue(error?.message || error)
    }
  }
)

export const getRecordById = createAsyncThunk(
  'zoho/getRecordById',
  async (config: GetRecordByIdProps, { rejectWithValue }) => {
    try {
      const zoho = getZohoCreator()
      console.log('CONFIG!', config)
      
      const configData = {
        appName: config?.appName,
        reportName: config?.reportName,
        id: config?.id,
      }

      console.log('CONFIG_DATA!', configData)
      const response = await zoho.API.getRecordById(configData)
      return response
    } catch (error: any) {
      return rejectWithValue(error?.message || error)
    }
  }
)




export const uploadFile = createAsyncThunk(
  'zoho/uploadFile',
  async (config: UploadFileProps, { rejectWithValue }) => {
    try {
      const result = await getZohoCreator().API.uploadFile(config)
      return {
        identifier: `${config.appName}-${config.id}-${config.fieldName}`,
        result,
      }
    } catch (err: any) {
      return rejectWithValue(err?.message || err)
    }
  }
)



// Redux slice
const zohoSlice = createSlice({
  name: 'zoho',
  initialState,
  reducers: {
    handleChangeState: (state, { payload: { name, value } }) => {
      state[name] = value
    },
  },
  extraReducers: (builder) => {
    builder
      // ➕ initializeUser
      .addCase(initializeUser.pending, (state) => {
        state.loading = true
      })
      .addCase(initializeUser.fulfilled, (state, action) => {
        state.loading = false
        const { stateName, response } = action.payload
        state[stateName] = response || {}
      })
      .addCase(initializeUser.rejected, (state, action) => {
        state.loading = false
        console.error('Error initializing user:', action.payload)
      })
      // ➕ getQueryParams
      .addCase(getQueryParams.pending, (state) => {
        state.loading = true
      })
      .addCase(getQueryParams.fulfilled, (state, action) => {
        state.loading = false
        const { stateName, response } = action.payload
        state[stateName] = response || {}
      })
      .addCase(getQueryParams.rejected, (state, action) => {
        state.loading = false
        console.error('Error initializing getQueryParams:', action.payload)
      })
      // ➕ getWidgetParams
      .addCase(getWidgetParams.pending, (state) => {
        state.loading = true
      })
      .addCase(getWidgetParams.fulfilled, (state, action) => {
        state.loading = false
        const { stateName, response } = action.payload
        state[stateName] = response || {}
      })
      .addCase(getWidgetParams.rejected, (state, action) => {
        state.loading = false
        console.error('Error initializing getWidgetParams:', action.payload)
      })
      // ➕ New case for invokeCustomApi
      .addCase(invokeCustomApi.pending, (state) => {
        state.loading = true
      })
      .addCase(invokeCustomApi.fulfilled, (state, action) => {
        state.loading = false
        state[action?.meta?.arg?.identifier] = action.payload // Or set a specific field
      })
      .addCase(invokeCustomApi.rejected, (state, action) => {
        state.loading = false
        console.error(
          'Error invoking custom API:',
          action.payload,
          action?.meta?.arg?.identifier
        )
      })
  },
})

export const { handleChangeState } = zohoSlice.actions
export default zohoSlice.reducer
