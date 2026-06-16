import React,{useContext,useState,useEffect} from 'react'
import { AppContext } from '../../context/AppContext'
import { dummyDashboardData } from '../../assets/assets'


const dashboard = () => {

  const {currency}=useContext(AppContext)
  const [dashboardData,setDashboardData]=useState(null)

  const fetchDashboardData=async()=>{
    setDashboardData(dummyDashboardData)
  }
  useEffect(()=>{
    fetchDashboardData()
  },[])
   
  return dashboardData ? (
    <div className='min-h-screen flex flex-col items-start justify-between gap-8 md:p=8 md:pb-0 p-4 pt-8 pb-0'>
      <div className='space-y-5'></div>
     
    </div>
      )
    :<Loading></Loading>
}

export default dashboard