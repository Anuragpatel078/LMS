import {useContext,useState} from 'react'
import { AppContext } from '../../context/AppContext'
import {useParams} from 'react-router-dom'
import { assets } from '../../assets/assets'
import humanizeDuration from 'humanize-duration'
import YouTube from 'react-youtube'
import Footer from '../../components/student/Footer'
import Rating from '../../components/student/Rating'

const Player = () => {
  const {enrolledCourses,calculateChapterTime}=useContext(AppContext)
  const {courseId}=useParams()
  const [openSections,setOpenSections]=useState({})
  const [playerData,setPlayerData]=useState(null)

  const courseData=enrolledCourses.find((course)=>course._id===courseId) || null

  const toggleSection=(index)=>{
    setOpenSections((prev)=>({
      ...prev,
      [index]:!prev[index],
    }))
  }

  if(!courseData){
    return <div className='p-10 text-gray-600'>Course not found.</div>
  }

  return (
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
                      <img src={assets.play_icon} alt='play icon' className='w-4 h-4 mt-1' />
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
          <Rating></Rating>
        
      </div>
      </div>

     

      {/* right column*/}
      <div className='md:mt-10 w-full md:max-w-[500px]'>
        {playerData?(
          <div>
            <YouTube videoId={playerData.videoId} iframeClassName='w-full aspect-video'></YouTube>
          <div className='flex justify-between items-center mt-1'>
          <p>{playerData.chapter}.{playerData.lecture} {playerData.lectureTitle}</p>
          <button className='text-blue-600'>Mark</button>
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
  )
}

export default Player
