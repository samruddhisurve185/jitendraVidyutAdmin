import React from 'react'
import Formcomponents from './components/Formcomponents'
// import DummyTableWithPagination from './components/DummyTableWithPagination'
import CustomModal from './components/CustomModal';

 
const page = () => {
  return (
    <div>
        <Formcomponents/>
        {/* <DummyTableWithPagination/> */}
         <CustomModal />
    </div>
  )
}

export default page