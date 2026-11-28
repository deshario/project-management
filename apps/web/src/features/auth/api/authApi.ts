import { httpAuthApi } from './authApi.http'
import { mockAuthApi } from './authApi.mock'

// Set VITE_MOCK_API=false to talk to the real backend through the Vite proxy.
const useMock = import.meta.env.VITE_MOCK_API !== 'false'

export const authApi = useMock ? mockAuthApi : httpAuthApi
