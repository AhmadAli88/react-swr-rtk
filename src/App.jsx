import React, { Suspense } from "react";
import { BrowserRouter } from "react-router-dom";
import { RouterConfig } from "./Navigation/RouterConfig";
import { LoaderPageWithoutBG } from "./assets/genericComponents/Loader";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { store, persistor } from "../src/redux/store/index";
import SWRProvider from "./providers/SWRProvider"
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
  <ToastContainer
    position="top-right"
    autoClose={2000}
    hideProgressBar={false}
    newestOnTop={false}
    closeOnClick
    rtl={false}
    pauseOnFocusLoss
    draggable
    pauseOnHover
    theme="light"
  />;
  return (
    <Provider store={store}>
      <PersistGate loading={<LoaderPageWithoutBG />} persistor={persistor}>
        <SWRProvider>
          <Suspense fallback={<LoaderPageWithoutBG />}>
            <BrowserRouter>
              <RouterConfig />
            </BrowserRouter>
          </Suspense>
        </SWRProvider>
      </PersistGate>
    </Provider>
  );
}

export default App;
