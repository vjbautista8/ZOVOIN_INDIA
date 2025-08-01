declare global {
  interface ZohoCustomApiConfig {
    api_name: string
    content_type: string
    http_method: 'GET' | 'POST' | 'PUT' | 'DELETE'
    payload?: Record<string, any>
    public_key: string
  }
  interface Window {
    ZOHO: {
      CREATOR: {
        init: () => Promise<void>
        UTIL: {
          getInitParams: () => any // Define the return type if known, otherwise use `any`
          getQueryParams: () => any
          getWidgetParams: () => any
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
            id: string
            data: Record<string, any>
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
    }
  }
}

export {}
