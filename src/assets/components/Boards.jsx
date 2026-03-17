import React, { useState } from 'react'
import { useEffect } from 'react'
import axios from 'axios';
import { FaLock, FaUsers, FaGlobe } from 'react-icons/fa';
import { FaArrowDownWideShort } from 'react-icons/fa6';
import { FaUser } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const key = import.meta.env.VITE_TRELLO_KEY
const token = import.meta.env.VITE_TRELLO_TOKEN



const Boards = ({setBackground}) => {
    const [data, setData] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const [isCheckBoxOpen, setIsCheckBoxOpen] = useState(false);
    const [selectedOption, setSelectedOption] = useState("Workspace");
    const [boardName, setBoardName] = useState("");
    const [openCreate, setOpenCreate] = useState(false)
    const navigate = useNavigate();
    const visibilityOptions = [
        {
            id: 1,
            title: "Private",
            description: "Board members and Trello Workspace admins can see and edit this board.",
            icon: <FaLock />,
            value: "private"
        },
        {
            id: 2,
            title: "Workspace",
            description: "All members of the Trello Workspace can see and edit this board.",
            icon: <FaUsers />,
            value: "workspace"
        },
        {
            id: 3,
            title: "Public",
            description: "Anyone on the internet can see this board. Only board members can edit.",
            icon: <FaGlobe />,
            value: "public"
        }
    ];

    const navigation = (requestedId) =>{
        navigate(`/dashboard/${requestedId}`)
    }

    useEffect(() =>{
        axios.get(`https://api.trello.com/1/members/me/boards?key=${key}&token=${token}`)
        .then((response) =>{
            setData(response.data)
        })
        .catch((error) =>{
            console.error(error)
        })
    },[])

    const newBoard = () =>{
        axios.post(`https://api.trello.com/1/boards/?name=${boardName}&key=${key}&token=${token}`)
        .then((response) =>{
            setData(response.data);
        })
        .catch((error) =>{
            alert("error  while cerating");;
            console.log(error)
        })
    }
    const enteredBoardName = () =>{
        setOpenCreate(!openCreate);
    }

    

    return (
        <div className='flex flex-col p-5 gap-7'>
        <div className='flex flex-row gap-2 items-center justify-start'><FaUser/><h1 className='font-bold text-lg'>Your Boards</h1></div>
        <div className='flex flex-col gap-10  justify-start items-center md:flex-row  flex-wrap'>
            
            {
                data.map((boards, index) =>(
                    <div className='w-[250px] h-[150px] rounded-xl shadow-xl' key={index} onClick={() => (navigation(boards.id),boards.prefs.backgroundImage ? setBackground(boards.prefs.backgroundImage): setBackground("https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSSdQuuSKIkMH4xrrZaeh5Nm7Zlp0ks4eIMEA&s"))}>
                        <div className='bg-[#0079BF] w-full h-[70%] rounded-t-xl'>{boards.prefs.backgroundImage !== null ? (<img src={boards.prefs.backgroundImage} className='w-full h-full object-cover rounded-t-xl'/>) : (<img src={"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSSdQuuSKIkMH4xrrZaeh5Nm7Zlp0ks4eIMEA&s"} className='w-full h-full object-cover rounded-t-xl'/>) }</div>
                        <div>
                            <div className='w-full h-[20%] bg-[#1F1F21] text-white p-3 rounded-b-xl'>{boards.name}</div>
                        </div>
                       
                    </div>
                ))
            }
            <button className='w-[250px] h-[150px] rounded-xl flex justify-center items-center text-white bg-[#2C2C2E] relative' onClick={() => ( setIsOpen(!isOpen))}>
                Create new board
            </button>
            { isOpen &&
                <div className='w-[300px] flex flex-col gap-6 p-5 bg-pink-500 absolute right-3 top-11'>
                    <div className='w-full items-center justify-center'>Create Board</div>
                <div className='flex flex-col gap-5'>
                        <div className='flex flex-col justify-start items-start'>
                            <div>Board tiltle <sup>*</sup></div>
                            <input type="text"  value={boardName}  className='w-full h-8 rounded-md' onChange={(e) => (setBoardName(e.target.value), enteredBoardName())}/>
                            <div>👋 Board title is required</div>
                        </div>
                        <div className='flex flex-col justify-start items-start'>
                            <div>Visibility<sup>*</sup></div>
                            <div className='flex flex-row justify-center items-center w-full border-2 rounded-md px-2'>
                                <div className='w-full h-8 flex items-center justify-start ' onClick={() => setIsCheckBoxOpen(!isCheckBoxOpen)}>{selectedOption}</div><FaArrowDownWideShort/>
                            </div>
                            <div className="relative w-[200px] mt-5">
                                {isCheckBoxOpen && (
                                    <div className="absolute bg-white shadow-lg rounded-md w-[300px]">
                                        {visibilityOptions.map((item) => (
                                            <div key={item.id} className="p-4 flex flex-row gap-3 hover:bg-[#8fb8f6] cursor-pointer" onClick={()=>(setSelectedOption(item.title), setIsCheckBoxOpen(false))}>
                                            
                                            <div className="text-lg">
                                                {item.icon}
                                            </div>
                                            
                                            <div className="flex flex-col">
                                                <h1 className="font-semibold">{item.title}</h1>
                                                <p className="text-sm text-gray-500">{item.description}</p>
                                            </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                </div>
                            </div>
                    </div>
                                
                    <button className={`w-full border-2 p-1 rounded-md ${boardName === ""
                            ? "bg-[#303134] text-[#57585E]"
                            : "bg-blue-500 text-white"}`} disabled={boardName === ""} onClick={() => (setIsOpen(!isOpen), newBoard())}>Create</button>

                    <button className='bg-[#303134] text-[#57585E] rounded-md'>Start with a template</button>
                </div>
            }
        </div>
        </div>
    )
}

export default Boards