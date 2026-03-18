const key = import.meta.env.VITE_TRELLO_KEY
const token = import.meta.env.VITE_TRELLO_TOKEN


import React from 'react'
import { useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import axios from 'axios'
import { CgCompress } from "react-icons/cg";
import { FaEllipsisH,FaRegEdit } from "react-icons/fa";
import { FiPlusSquare } from "react-icons/fi";
import { BiPlus } from "react-icons/bi";
import { VscLightbulbEmpty } from "react-icons/vsc";
import { RxCross2 } from "react-icons/rx";
import { useNavigate } from 'react-router-dom'


const DashBoard = ({background}) => {

    const {id} = useParams()
    const [data, setData ] = useState([])
    const [isInputClicked, setIsInputClicked] = useState(false)
    const [activeInput, setActiveInput] = useState(null)
    const [cardValue, setCardValue] = useState("")
    const [accessCards, setAccessCards] = useState({});
    const [openAddAnother, setOpenAddAnother] = useState(false)
    const [newList, setNewList] = useState(null);
    const [boardId, setBoardId] = useState(null);
    const [editingCardId, setEditingCardId] = useState(null);
    const [activeListMenu, setActiveListMenu] = useState(null);
    localStorage.setItem("bg", background);
    const navigate = useNavigate()

    const deleteList = (listId) => {
        axios.put(`https://api.trello.com/1/lists/${listId}?closed=true&key=${key}&token=${token}`)
            .then(() => {
            setData(prev => prev.filter(list => list.id !== listId))
            setActiveListMenu(null) 
            })
            .catch(err => console.log(err))
    }
    
    const gettingCardsForEachList = (listId) =>{
            axios.get(`https://api.trello.com/1/lists/${listId}/cards?key=${key}&token=${token}`)
            .then((response) =>{
                 setAccessCards(prev => ({
                ...prev,
                [listId]: response.data
            }))
            })
            .catch((error) =>{
                console.log(error)
            })
    }   

    useEffect(() =>{
            axios.get(`https://api.trello.com/1/boards/${id}/lists?key=${key}&token=${token}`)
            .then((response) =>{
                setData(response.data)
                 response.data.forEach(list => {
                    gettingCardsForEachList(list.id) 
                    setBoardId(list.idBoard)   
                })
            })
            .catch((error)=>{
                console.log(error)
            })
    }, [id])


    const creatingCard = (listId) => {
    axios.post(
        `https://api.trello.com/1/cards?idList=${listId}&name=${cardValue}&key=${key}&token=${token}`)
    .then((res) => {
        console.log(res)
        gettingCardsForEachList(listId)
        setCardValue("")
        
    })
    .catch((err) => console.log(err))
}


    const addingNewList = (listId, boardId)  =>{
        axios.post(`https://api.trello.com/1/lists?name=${listId}&idBoard=${boardId}&key=${key}&token=${token}`)
        .then((res) =>{
            setNewList("");
            console.log(res);
            setData(prev=>[...prev, res.data]);
        })
        .catch((error) =>{
            console.log(error)
        })
    }

    const deleteCardFunction = (cardId, listId) => {
    axios.delete(`https://api.trello.com/1/cards/${cardId}?key=${key}&token=${token}`)
        .then((response) => {
            console.log(response)
            gettingCardsForEachList(listId)
        })
        .catch((error) => {
            console.log(error)
        })
    }   

    const cardClicked = (boardId, cardId, listId) =>{
    navigate(`/checklist/${boardId}/${cardId}/${listId}`, {
        state: { background }
    })
}

    return (
     <div 
        style={{ 
            backgroundImage: `url(${background})`, 
            backgroundSize: "cover", 
            backgroundPosition: "center",
            backgroundAttachment: "fixed", 
            minHeight: "100vh" 
        }} 
        className='w-full flex flex-row p-10 gap-5 overflow-x-auto items-start' 
     >
        {
            data.map((board, index) =>{
                return(
                
                <div className='rounded-lg w-[300px] min-w-[300px] flex-shrink-0 bg-[#101204] px-5 py-5 text-[#CEC396] h-fit' key={index}>
                    <div className=' relative flex justify-between w-full'>
                        <div className="font-semibold truncate pr-2">{board.name}</div>
                        <div className='flex flex-row gap-2 items-center'>
                            <CgCompress/>
                            <FaEllipsisH 
                                className="cursor-pointer"
                                onClick={() => 
                                    setActiveListMenu(prev => prev === board.id ? null : board.id)
                                }
                                />
                            {
                                activeListMenu === board.id && (
                                    <div className='absolute top-10 right-2 w-[160px] bg-[#1E2016] text-white rounded-lg shadow-lg border border-gray-700 z-50'>
                                    
                                    <button
                                        className='w-full text-left px-3 py-2 hover:bg-red-500 rounded-t-lg transition'
                                        onClick={() => deleteList(board.id)}
                                    >
                                        Delete List
                                    </button>

                                    <button
                                        className='w-full text-left px-3 py-2 hover:bg-gray-700 rounded-b-lg transition'
                                        onClick={() => setActiveListMenu(null)}
                                    >
                                        Cancel
                                    </button>

                                    </div>
                                )
                                }
                        </div>
                    </div>
                    {/* cards functionn */}
                    <div className='flex justify-between items-center w-full pt-3 gap-5 flex-col'>
                        <div className='flex flex-col w-full'>
                            {
                                accessCards[board.id]?.map((card) => (
                                editingCardId !== card.id ? (
                                    <div key={card.id} className="p-2 bg-[#1E2016] border border-transparent rounded-md mt-2 h-fit w-full flex flex-row justify-between hover:border-white cursor-pointer" onClick={() => cardClicked(board.idBoard, card.id, board.id)}   >
                                        <span className="break-words max-w-[80%]">{card.name}</span>
                                        <FaRegEdit onClick={(e) => (setEditingCardId(card.id), e.stopPropagation())} />
                                    </div>
                                    ) : (
                                        <div key={card.id} className="p-2 bg-[#1E2016] border-transparent rounded-md mt-2 h-fit w-full flex flex-row justify-between">
                                            <span className="text-sm italic opacity-70">{card.name}</span>
                                            <div className="flex gap-1">
                                                <button
                                                    className='px-2 py-1 bg-red-400 text-white rounded text-xs'
                                                    onClick={() => (deleteCardFunction(card.id, board.id))}
                                                >
                                                    Delete
                                                </button>
                                                <button
                                                    className='px-2 py-1 bg-gray-600 text-white rounded text-xs'
                                                    onClick={() => setEditingCardId(null)}
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    )
                                ))
                            }
                        </div>
                        <div className='flex justify-between items-center w-full pt-3'>
                            {
                                isInputClicked && activeInput === index ? (
                                        <div className='flex flex-col gap-3 w-full'>
                                            <input type="text" placeholder='Enter a value...' className='h-[40px] w-full p-3 rounded-lg bg-[#10120F] text-white outline-none border border-gray-700' onChange={(e) => setCardValue(e.target.value)}/>
                                            <div className='flex flex-row gap-3'>
                                                <button className='bg-[#8FB8F6] text-black flex px-3 py-1 items-center justify-center rounded-md text-sm font-bold' onClick={() => (creatingCard(board.id), setIsInputClicked(false))}>Add card</button>
                                                <button className='flex flex-row bg-[#48245D] text-white px-2 py-1 items-center justify-center rounded-md text-xs'><VscLightbulbEmpty/>Tip</button>
                                                <button className='p-1 hover:bg-[#2A2C21] rounded text-white' onClick={()=>(setIsInputClicked(!isInputClicked), setActiveInput(null))}>X</button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex flex-row justify-between items-center w-full">
                                            <div className='flex gap-2 justify-start items-center hover:bg-[#2A2C21] py-2 px-2 rounded-lg cursor-pointer w-full' onClick={()=>(setIsInputClicked(true), setActiveInput(index))}>
                                                <BiPlus/>
                                                <span className="text-sm">Add a card</span>
                                            </div>
                                            <FiPlusSquare className="cursor-pointer"/>
                                        </div>
                                )
                            }
                        </div>
                    </div>
                </div>
             ) })
        }
        {/* Add list function */}
        <div className='flex-shrink-0 w-[250px]'>
            <div className={`p-2 flex flex-row gap-5 rounded-md ${openAddAnother ? 'bg-white text-black' : 'bg-white/20 hover:bg-white/30 text-white'} h-fit items-center justify-start cursor-pointer transition-all`}>
                {
                    openAddAnother ? (
                        <div className='flex flex-col w-full gap-2'>
                            <input type="text" autoFocus placeholder='Enter list name...' className='p-2 text-black bg-gray-100 rounded outline-none border border-blue-400' onChange={(e) => setNewList(e.target.value)}/>
                            <div className='flex flex-row gap-2'>
                                <button className='px-3 py-1 bg-blue-600 text-white rounded text-sm' onClick={()=>(setOpenAddAnother(false), addingNewList(newList, boardId))}>Add list</button>
                                <button className='p-2 hover:bg-gray-200 rounded text-black' onClick={()=>setOpenAddAnother(!openAddAnother)}><RxCross2 /></button>
                            </div>
                        </div>
                        ) : (
                        <div className='flex flex-row justify-center items-center gap-1 w-full' onClick={()=>setOpenAddAnother(true)}>
                            <BiPlus />
                            <p>Add another list</p>
                        </div>
                    )
                }
            </div>
        </div>
      </div>
    )
}

export default DashBoard