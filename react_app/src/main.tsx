import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import AppRoutes from './router' // this is now a React component
import '@/index.css'
import AppProvider from './AppProvider'
import { Provider } from 'react-redux'
import { store } from './store/store'



window.ZOHO.CREATOR.init().then(() => {
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <Provider store={store}>
      <AppProvider>
        <HashRouter>
          
          <AppRoutes />
        </HashRouter>
      </AppProvider>
    </Provider>
  )
})
