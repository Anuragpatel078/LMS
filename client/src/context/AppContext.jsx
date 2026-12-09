import { createContext, useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import humanizeDuration from "humanize-duration";
import { useAuth, useUser } from "@clerk/clerk-react";
import axios from 'axios'
import { toast } from "react-toastify";


export const AppContext = createContext();

export const AppContextProvider = (props) => {
  const backendUrl = (import.meta.env.VITE_BACKEND_URL || "http://localhost:5000").replace(/\/$/, "");

  const currency = import.meta.env.VITE_CURRENCY;
  const navigate = useNavigate();

  const { getToken } = useAuth();
  const { user } = useUser();

  const [allCourses, setAllCourses] = useState([]);
  const [isEducator, setIsEducator] = useState(false);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [userData,setUserData]=useState(null);

  //fetch all Courses
  const fetchAllCourses = useCallback(async () => {
    try {
      const { data } = await axios.get(backendUrl + '/api/course/all');
      if (data.success) {
        setAllCourses(data.courses);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  }, [backendUrl]);
//fetch Userdata


const fetchUserData = useCallback(async () => {
  if (user?.publicMetadata?.role === 'educator') {
    setIsEducator(true);
  } else {
    setIsEducator(false);
  }

  try {
    const token = await getToken();
    if (!token) {
      console.warn('No authentication token available');
      return;
    }
    const { data } = await axios.get(backendUrl + '/api/user/data', {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (data.success) {
      setUserData(data.user);
    } else {
      toast.error(data.message);
    }
  } catch (error) {
    if (error.response?.status === 401) {
      console.error('Unauthorized: Please log in to continue');
    } else {
      toast.error(error.message);
    }
  }
}, [backendUrl, getToken, user?.publicMetadata?.role]);



  //function to calculate average rating of course
  const calculateRating = (course) => {
    if (course.courseRatings.length === 0) {
      return 0;
    }
    let totalRating = 0;
    course.courseRatings.forEach((rating) => {
      totalRating += rating.rating;
    });
    return Math.floor(totalRating / course.courseRatings.length);
  };

  //function to calculate Course chapter time
  const calculateChapterTime = (chapter) => {
    let time = 0;
    chapter.chapterContent.forEach((lecture) => (time += lecture.lectureDuration));
    return humanizeDuration(time * 60 * 1000, { units: ["h", "m"] });
  };

  //function to calculate course Duration
  const calculateCourseDuration = (Course) => {
    let time = 0;
    Course.courseContent.forEach((chapter) =>
      chapter.chapterContent.forEach((lecture) => (time += lecture.lectureDuration))
    );
    return humanizeDuration(time * 60 * 1000, { units: ["h", "m"] });
  };

  //function calculate to No of lectures in the course
  const calculateNoOfLectures = (course) => {
    let totalLectures = 0;

    course.courseContent.forEach((chapter) => {
      if (Array.isArray(chapter.chapterContent)) {
        totalLectures += chapter.chapterContent.length;
      }
    });
    return totalLectures;
  };

  // fetch User Enrolled Courses
  const fetchUserEnrolledCourses = useCallback(async () => {
    try {
      const token = await getToken();
      if (!token) {
        console.warn('No authentication token available');
        return;
      }
      const { data } = await axios.get(backendUrl + '/api/user/enrolled-courses', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (data.success) {
        setEnrolledCourses([...data.enrolledCourses].reverse());
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      if (error.response?.status === 401) {
        console.error('Unauthorized: Please log in to access enrolled courses');
      } else {
        toast.error(error.message);
      }
    }
  }, [backendUrl, getToken]);

  useEffect(() => {
    fetchAllCourses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (user) {
      fetchUserData();
      fetchUserEnrolledCourses();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const value = {
    currency,
    allCourses,
    navigate,
    calculateRating,
    isEducator,
    setIsEducator,
    calculateNoOfLectures,
    calculateChapterTime,
    calculateCourseDuration,
    enrolledCourses,
    backendUrl,userData,setUserData,getToken,fetchAllCourses
  };

  return <AppContext.Provider value={value}>{props.children}</AppContext.Provider>;
};