import React, { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Appcontext } from "../context/Appcontext";
import { assets } from "../assets/assets_frontend/assets";
import RelatedDoctors from "../components/RelatedDoctors";
import { toast } from "react-toastify";
import axios  from "axios";
function Appointments() {
  const { docId } = useParams();
  const { doctors, currencySymbol,backendUrl,token,getDoctorsData, } = useContext(Appcontext);
  const [doctrInfo, setDocInfo] = useState(null);
  const navigate=useNavigate()
  const fetchDocInfo = async () => {
    const docInfo = await doctors.find((doc) => doc._id === docId);
    setDocInfo(docInfo);
  };
  useEffect(() => {
    fetchDocInfo();
  }, [doctors, docId]);
  // console.log(doctrInfo.image);

  //now making doctor slot
  const [doctrSlot, setDoctrSlot] = useState([]);
  const [slotIndex, setSlotIndex] = useState(0);
  const [slotTime, setslotTime] = useState("");
  const daysOfweek=["SUN","MON","TUE","WED","THU","FRI","SAT"]
  const getAvailableSlot = async () => {
    //clearing previous slot
    setDoctrSlot([]);
    //getting current date
    let today = new Date();
    for (let i = 0; i < 7; i++) {
      //getting date with index
      let currentDate = new Date(today);
      currentDate.setDate(today.getDate() + i); //getting future 7 days
      //setting end time of the date with index
      let endTime = new Date();
      endTime.setDate(today.getDate() + i);
      endTime.setHours(21, 0, 0, 0); //3 zeros for hour minute and seconds(9'o clock)
      //setting hours
      if (today.getDate() === currentDate.getDate()) {
        //means in today day
        currentDate.setHours(
          currentDate.getHours() > 10 ? currentDate.getHours() + 1 : 10,
        );
        currentDate.setMinutes(currentDate.getMinutes() > 30 ? 30 : 0);
      } else {
        //means for future date
        currentDate.setHours(10);
        currentDate.setMinutes(0);
      }
      let timeSlots = [];
      while (currentDate < endTime) {
        //agar time end time seh phele ka h th hum 30 minutes k slot banayenge
        let formattedTime = currentDate.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
        //now after connection with backend we are hiding the time slot which is already booked
        let day=currentDate.getDate()
        let month=currentDate.getMonth()+1
        let year=currentDate.getFullYear()
        const slotDate=day+"_"+month+"_"+year
        const slotTime=formattedTime
        const isSlotAvailable=doctrInfo.slots_booked[slotDate] && doctrInfo.slots_booked[slotDate].includes(slotTime)?false:true
         if(isSlotAvailable){
          //add slot to array
          timeSlots.push({
            dateTime:new Date(currentDate),
            time:formattedTime
          })
         }
      
        //increamnet current time by 30 minutes
        currentDate.setMinutes(currentDate.getMinutes() + 30);
        
      }
      //adding in slotTime state
        setDoctrSlot((prev) =>([...prev, timeSlots]));
    }
  };
  useEffect(() => {
    getAvailableSlot();
  }, [doctrInfo]);
  //to see slots data
  useEffect(()=>{console.log(doctrSlot);
  },[doctrSlot])

  //to book an apointment
  const bookAppointment=async () => {
      //checking user is logged in or not
      if(!token){
        toast.warn("Login To Book Appointment")
        return navigate("/login")
      }
    try {
      const date=doctrSlot[slotIndex][0].dateTime//accessing date 
      let day=date.getDate()
      let month=date.getMonth()+1
      let year=date.getFullYear()
      const slotDate=day+"_"+month+"_"+year
      // console.log(slotDate);
      const {data}=await axios.post(backendUrl+"/api/user/book-appointment",{docId,slotDate,slotTime},{headers:{token}})
      if(data.success){
        toast.success(data.message)
        getDoctorsData()
        navigate("/my-appointment")
      }
      else{
        toast.error(data.message)
      }
      
    } catch (error) {
      console.log(error);
      toast.error(error.message)
    }
  }
  return (
    doctrInfo && (
      <div>
        {/* doctor details */}
        <div className="flex flex-col sm:flex-row gap-4 ">
          <div>
            <img
              className="bg-primary w-full sm:max-w-72 rounded-lg"
              src={doctrInfo.image}
              alt=""
            />
          </div>
          <div className="flex-1 border border-gray-400 rounded-lg p-8 py-7 bg-white mx-2 sm:mx-0 mt-[-80px] sm:mt-0 mt-[-80px] sm:mt-0">
            {/* doc info */}
            <p className="flex items-center gap-2 text-2xl font-medium text-gray-900">
              {doctrInfo.name}
              <img className="w-5 " src={assets.verified_icon} alt="" />
            </p>
            <div className="flex items-center gap-2 text-sm mt-1 text-gray-600 ">
              <p>
                {doctrInfo.degree} - {doctrInfo.speciality}
              </p>
              <button className="py-0.5 px-2 border text-xs rounded-full ">
                {doctrInfo.experience}
              </button>
            </div>
            {/* doctor about */}
            <div>
              <p className="flex items-center gap-1 text-sm font-medium text-gray-900 mt-3 ">
                About <img src={assets.info_icon} alt="" />
              </p>
              <p className="text-sm text-gray-500 max-w-[700px] mt-1 ">
                {doctrInfo.about}
              </p>
            </div>
            <p className="text-gray-500 font-medium mt-4 ">
              Appointment fee:{" "}
              <span className="text-gray-600 ">
                {currencySymbol}
                {doctrInfo.fees}
              </span>
            </p>
          </div>
        </div>
        {/* booking slots */}
        <div className="sm:ml-72 sm:pl-4 mt-4 font-medium text-gray-700">
          <p>Booking Slots</p>
          <div className="flex gap-3 items-center w-full overflow-x-scroll mt-4"> {
            doctrSlot.length &&
            doctrSlot.map((item,index)=>(
              <div onClick={()=>setSlotIndex(index)} className={`text-center py-6 min-w-16 rounded-full cursor-pointer ${slotIndex===index?'bg-primary text-white':'border border-gray-200'}`} key={index}>
                <p>{item[0] && daysOfweek[item[0].dateTime.getDay()]}</p>
                <p>{item[0] && item[0].dateTime.getDate()}</p>
              </div>
            ))
            }</div>
            <div className="flex items-center gap-3 w-full overflow-x-scroll mt-4 ">
              {doctrSlot.length && doctrSlot[slotIndex].map((item,index)=>(
                <p onClick={()=>setslotTime(item.time)} className={`text-sm font-light flex-shrink-0 px-5 py-2 rounded-full cursor-pointer ${item.time===slotTime?'bg-primary text-white':'text-gray-400 border border-gray-300 '}`} key={index}>
                  {item.time.toLowerCase()}
                </p>
              ))}
            </div>
            <button onClick={bookAppointment} className="bg-primary text-white text-sm font-light px-14 py-3 rounded-full my-6">Book an appointment</button>
        </div>
        {/* related doctors */}
        <RelatedDoctors docId={docId} speciality={doctrInfo.speciality}/>
      </div>
    )
  );
}

export default Appointments;
