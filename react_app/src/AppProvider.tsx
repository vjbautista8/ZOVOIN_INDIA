import React, { useEffect, useState } from 'react'
import { ThemeProvider } from '@/components/theme-provider'
import { LanguageProvider } from '@/components/language-provider'
import { Toaster } from '@/components/ui/toaster'
import Loader from './components/loader'

import { AppDispatch, store } from './store/store'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { getAllRecords, getQueryParams, getWidgetParams, handleChangeState, initializeUser } from './features/zoho/zohoSlice'
import { TooltipProvider } from './components/ui/tooltip'
import ConfettiProvider from './providers/confetti-provider'
import ScrollToTopButton from './components/custom/ScrollToTopButton'
import UnauthorisedErrorUser from './pages/errors/unauthorised-user'


interface AppProviderProps {
  children?: React.ReactNode
}

const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [appReady, setAppReady] = useState(false)
  const [validUser, setValidUser] = useState(false)

  const queryClient = new QueryClient()

  const dispatch = store.dispatch as AppDispatch

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Step 1: Initialize current user
        const userInitializationParams = { stateName: 'CURRENT_USER' }
        const userInit = await dispatch(
          initializeUser(userInitializationParams)
        ).unwrap()

        // Step 1: Initialize current user
        const userInitializationGetWidgetParams = {
          stateName: 'getWidgetParams',
        }
        const getWidgetParamsInit = await dispatch(
          getWidgetParams(userInitializationGetWidgetParams)
        ).unwrap()
        console.log('getWidgetParams', getWidgetParamsInit)

        // Step 1: Initialize current user
        const userInitializationGetQueryParamsInit = {
          stateName: 'getWidgetParams',
        }
        const getQueryParamsInit = await dispatch(
          getQueryParams(userInitializationGetQueryParamsInit)
        ).unwrap()
        console.log('getQueryParams', getQueryParamsInit)

        // Access appLinkName and loginUserEmail from the response of userInit
        const appLinkName = userInit.response?.appLinkName
        const loginUserEmail = userInit.response?.loginUser

        if (!appLinkName) {
          throw new Error(
            'Failed to initialize current user: appLinkName is missing'
          )
        }
        if (!loginUserEmail) {
          throw new Error(
            'Failed to initialize current user: loginUser is missing'
          )
        }
        // TODO CHECK USER DATA
        console.log('✅ USER DATA FETCHED:', loginUserEmail)
        const config = {
          appName: appLinkName,
          reportName: 'All_Users',
          page: 1,
          pageSize: 200,
          criteria: `Email == "${loginUserEmail}"`,
        }

        try {
          const resultData = await dispatch(getAllRecords(config)).unwrap()
          console.log('✅ USER DATA FETCHED:', resultData)

          const validData =
            resultData?.code === 3000 &&
            Array.isArray(resultData.data) &&
            resultData.data.length > 0

          if (validData) {
            dispatch(
              handleChangeState({
                name: 'USER_DATA',
                value: resultData.data,
              })
            )
          } else {
            console.warn('⚠️ USER DATA is empty or invalid:', resultData)
          }
          setAppReady(true)
          setValidUser(true)
        } catch (e) {
          console.log('USER DATA ERROR', e)
          setAppReady(true)
          setValidUser(false)
        }
        // //Value

        // const configSystem = {
        //   appName: appLinkName,
        //   reportName: 'All_Integrations',
        //   page: 1,
        //   pageSize: 200,
        //   criteria: `ID != 0`,
        // }
        // try {
        //   const result = await dispatch(getAllRecords(configSystem)).unwrap()
        //   console.log('✅ SYSTEM VARIABLES FETCHED:', result)

        //   const validData =
        //     result?.code === 3000 &&
        //     Array.isArray(result.data) &&
        //     result.data.length > 0

        //   if (validData) {
        //     const systemVariables = result.data.reduce((acc: any, item: any) => {
        //       if (item.Name && item.Value) {
        //         acc[item.Name] = item.Value
        //       }
        //       return acc
        //     }, {})
        //     console.log('✅ SYSTEM VARIABLES:', systemVariables)
        //     dispatch(
        //       handleChangeState({
        //         name: 'SYSTEM_VARIABLES',
        //         value: systemVariables,
        //       })
        //     )
        //   } else {
        //     console.warn('⚠️ SYSTEM VARIABLES is empty or invalid:', result)
        //   }
        // } catch (error) {
        //   console.log('Error fetching system variables:', error)
        // }

        setAppReady(true) // Mark app as ready
      } catch (error) {
        console.error('Error initializing app:', error)
        setAppReady(true) // Ensure appReady is set even if initialization fails
      }
    }

    initializeApp()
  }, [])

  if (!appReady) {
    return <Loader />
  }
  if (!validUser && appReady) {
    return <UnauthorisedErrorUser/>
  }

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme='light' storageKey='vite-ui-theme'>
        <LanguageProvider defaultLanguage='en' storageKey='vite-ui-language'>
          <TooltipProvider>
            <ConfettiProvider />
            <Toaster />
            {children}
            <ScrollToTopButton />
          </TooltipProvider>
        </LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}

export default AppProvider
