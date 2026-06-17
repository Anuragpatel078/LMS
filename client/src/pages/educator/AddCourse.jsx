import React,{useState,useEffect} from 'react'
import uniqid from 'uniqid'
import Quill from 'quill'

const AddCourse = () => {
  const quillRef=useRef(null);
  const editorRef=useRef(null);

  const [courseTitle,setCourseTitle]=usestate('')
  const [coursePrice,setCoursePrice]=usestate(0)
  const [discount,setDiscount]=useState(0)
  const [image,setImage]=useState(null)
  const [chapters,setChapters]=useState([]);
  const [showPopup,setShowPopup]=useState(false);
  const [currentChapterId,setCurrentChapterId]=useState(null);

  const [lectueDetails,setLectureDetails]=useState({
    lectureTitle:'',
    lectureDuration:'',
    lectureUrl:'',
    isPreviewFree:'false'

  }
)
useEffect(()=>{
  //initiate Quill only once
  if(!quillRef.current && editorRef.current){
    quillRef.current-new Quill(editorRef.current,{
      theme:'snow',
    });
  }

},[])
  return (
    <div className='h-screen overflow-scroll flex flex-col items-start justify-between md:p-8 md:pb-0 p-4 pt-8 pb-0'>
      <form>
/
      </form>

    </div>
  )
}

export default AddCourse