import {useContext,useState,useEffect} from 'react'
import { AppContext } from '../../context/AppContext'
import {useParams} from 'react-router-dom'
import { assets } from '../../assets/assets'
import humanizeDuration from 'humanize-duration'
import YouTube from 'react-youtube'
import Footer from '../../components/student/Footer'
import Rating from '../../components/student/Rating'
import axios from 'axios'
import { toast } from 'react-toastify'
import Loading from '../../components/student/Loading'

const Player = () => {
  const {enrolledCourses,calculateChapterTime,backendUrl,getToken,userData,fetchUserEnrolledCourses}=useContext(AppContext)
  const {courseId}=useParams()
  const [openSections,setOpenSections]=useState({})
  const [playerData,setPlayerData]=useState(null)
  const [courseData,setCourseData]=useState(null)
  const [progressData,setProgressData]=useState(null)
  const [initialRating,setInitialRating]=useState(0)

  const getCoursesData=()=>{
    enrolledCourses.map((course)=>{
      if(course._id===courseId){
        setCourseData(course)
        course.courseRatings.map((item)=>{
          if(item.userId===userData._id){
            setInitialRating(item.rating)
          }
        })
      }
    })
  }

  const toggleSection=(index)=>{
    setOpenSections((prev)=>({
      ...prev,
      [index]:!prev[index],
    }));
  };

  const markLectureAsCompleted=async(lectureId)=>{
    try{
      const token=await getToken()
      if(!token){
        return toast.error('Please log in to mark progress')
      }
      const {data}=await axios.post(backendUrl+'/api/user/update-course-progress',{courseId,lectureId},{headers:{Authorization:`Bearer ${token}`}})

      if(data.success){
        toast.success(data.message)
      }
      else{
        toast.error(data.message)
      }
    }
    catch(error){
      if(error.response?.status === 401){
        toast.error('Session expired. Please log in again')
      } else {
        toast.error(error.message)
      }
    }
  }

  const getCourseProgress=async()=>{
    try {
      const token=await getToken()
      if(!token){
        return;
      }
      const {data}=await axios.post(backendUrl+'/api/user/get-course-progress',{courseId},{headers:{Authorization:`Bearer ${token}`}})
      if(data.success){
        setProgressData(data.progressData)
      }
      else{
        toast.error(data.message)
      }
    } catch (error) {
      if(error.response?.status === 401){
        console.warn('User not authenticated')
      } else {
        toast.error(error.message)
      }
    }
  }

  const handleRate=async(rating)=>{
    try{
      const token=await getToken()
      if(!token){
        return toast.error('Please log in to rate this course')
      }
      const {data} =await axios.post(backendUrl+'/api/user/add-rating',{courseId,rating},{headers:{Authorization:`Bearer ${token}`}})

      if(data.success){
        toast.success(data.message)
        fetchUserEnrolledCourses()
      }
      else{
        toast.error(data.message)
      }
    }
    catch(error){
      if(error.response?.status === 401){
        toast.error('Session expired. Please log in again')
      } else {
        toast.error(error.message)
      }
    }
  }

  useEffect(()=>{
    if(enrolledCourses.length>0 && courseId){
      getCoursesData()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[enrolledCourses,courseId])

  useEffect(() => {
    if(courseId && enrolledCourses.length > 0) {
      getCourseProgress()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[courseId, enrolledCourses])

  if(!courseData){
    return <div className='p-10 text-gray-600'>Course not found.</div>
  }

  return courseData ? (
    <>
    <div className='p-4 sm:p-10 flex flex-col-reverse md:flex-row gap-10 md:px-36 md:pt-16'>
      <div className='flex-1 text-gray-800'>
        <h2 className='text-xl font-semibold'>Course Structure</h2>
        <div className='pt-5'>
          {courseData.courseContent.map((chapter,index)=>(
            <div key={index} className='border border-gray-300 bg-white mb-2 rounded'>
              <div className='flex items-center justify-between px-4 py-3 cursor-pointer select-none' onClick={()=>toggleSection(index)}>
                <div className='flex items-center gap-2'>
                  <img className={`transform transition-transform ${openSections[index]?'rotate-180':''}`} src={assets.down_arrow_icon} alt='arrow icon' />
                  <p>{chapter.chapterTitle}</p>
                </div>
                <p className='text-sm md:text-default'>{chapter.chapterContent.length} lectures - {calculateChapterTime(chapter)}</p>
              </div>
              <div className={`overflow-hidden transition-all duration-300 ${openSections[index] ? 'max-h-96' : 'max-h-0'}`}>
                <ul className='list-disc md:pl-10 pl-4 pr-4 py-2 text-gray-600 border-t border-gray-300'>
                  {chapter.chapterContent.map((lecture,i)=>(
                    <li key={i} className='flex items-start gap-2 py-1'>
                      <img src={progressData && progressData.lectureCompleted.includes(lecture.lectureId)?assets.blue_tick_icon:assets.play_icon} alt='play icon' className='w-4 h-4 mt-1' />
                      <div className='flex items-center justify-between w-full text-gray-800 text-xs md:text-default'>
                        <p>{lecture.lectureTitle}</p>
                        <div className='flex gap-2'>
                          {lecture.lectureUrl && (
                            <p
                              onClick={()=>setPlayerData({
                                ...lecture,
                                chapter: index + 1,
                                lecture: i + 1,
                                videoId:lecture.lectureUrl.split('/').pop(),
                              })}
                              className='text-blue-500 cursor-pointer'
                            >
                              Watch
                            </p>
                          )}
                          <p>{humanizeDuration(lecture.lectureDuration*60*1000,{units:['h','m']})}</p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
         <div className='flex items-center gap-2 py-3 mt-10'>
          <h1 className='text-xl font-bold'>Rate this Course:</h1>
          <Rating initialRating={initialRating} onRate={handleRate}></Rating>
        
      </div>
      </div>

     

      {/* right column*/}
      <div className='md:mt-10 w-full md:max-w-[500px]'>
        {playerData?(
          <div>
            <YouTube videoId={playerData.videoId} iframeClassName='w-full aspect-video'></YouTube>
          <div className='flex justify-between items-center mt-1'>
          <p>{playerData.chapter}.{playerData.lecture} {playerData.lectureTitle}</p>
          <button onClick={()=>markLectureAsCompleted(playerData.lectureId)} className='text-blue-600'>{progressData && progressData.lectureCompleted.includes(playerData.lectureId)?'completed': 'Mark Complete'}</button>
          </div>
          </div>
        )
        :
        <img className='w-full rounded-lg shadow-custom-card' src={courseData? courseData.courseThumbnail:''} alt=""></img>
      }
        </div>
      </div>
      <Footer></Footer>
   
    </>
  ):<Loading/>
}

export default Player
