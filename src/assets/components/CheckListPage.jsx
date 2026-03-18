import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { Checkbox, Input, Button, Progress, Popover, Select } from "antd";
import { 
  CloseOutlined, 
  CheckSquareOutlined, 
  UserOutlined, 
  TagOutlined, 
  ClockCircleOutlined, 
  PlusOutlined,
  AlignLeftOutlined
} from "@ant-design/icons";

const key = import.meta.env.VITE_TRELLO_KEY;
const token = import.meta.env.VITE_TRELLO_TOKEN;
const API_BASE = "https://api.trello.com/1";

const CheckListPage = () => {
  const { cardId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const bg = location.state?.background || localStorage.getItem("bg");

  const [card, setCard] = useState({});
  const [checklists, setChecklists] = useState([]);
  const [newChecklistName, setNewChecklistName] = useState("Checklist");
  const [newItem, setNewItem] = useState({});
  const [showAddPop, setShowAddPop] = useState(false);

      const fetchData = async () => {
        try {
          const [cardRes, checklistRes] = await Promise.all([
            axios.get(`${API_BASE}/cards/${cardId}?key=${key}&token=${token}`),
            axios.get(`${API_BASE}/cards/${cardId}/checklists?key=${key}&token=${token}`)
          ]);
          setCard(cardRes.data);
          setChecklists(checklistRes.data);
        } catch (err) { console.error(err); }
      };

      useEffect(() => { fetchData(); }, [cardId]);

  const createChecklist = async () => {
    if (!newChecklistName) return;
    await axios.post(`${API_BASE}/checklists?idCard=${cardId}&name=${newChecklistName}&key=${key}&token=${token}`);
    setNewChecklistName("Checklist");
    setShowAddPop(false);
    fetchData();
  };

  const deleteChecklist = async (id) => {
    await axios.delete(`${API_BASE}/checklists/${id}?key=${key}&token=${token}`);
    fetchData();
  };

  const addItem = async (checklistId) => {
    if (!newItem[checklistId]) return;
    await axios.post(`${API_BASE}/checklists/${checklistId}/checkItems?name=${newItem[checklistId]}&key=${key}&token=${token}`);
    setNewItem(prev => ({ ...prev, [checklistId]: "" }));
    fetchData();
  };

  const toggleItem = async (checkItemId, currentState) => {
    const newState = currentState === "complete" ? "incomplete" : "complete";
    await axios.put(`${API_BASE}/cards/${cardId}/checkItem/${checkItemId}?state=${newState}&key=${key}&token=${token}`);
    fetchData();
  };

  const getProgress = (items) => {
    if (!items || items.length === 0) return 0;
    const completed = items.filter(i => i.state === "complete").length;
    return Math.round((completed / items.length) * 100);
  };


  const addChecklistContent = (
    <div className="w-72 bg-[#282e33] text-[#b6c2cf] p-3 rounded-md shadow-xl border border-[#444]">
      <div className="relative flex justify-center items-center mb-5">
        <span className="text-sm font-semibold text-[#9fadbc]">Add checklist</span>
        <CloseOutlined 
          className="absolute right-0 cursor-pointer text-xs text-[#9fadbc]" 
          onClick={() => setShowAddPop(false)} 
        />
      </div>

      <div className="mb-4">
        <p className="text-[12px] font-bold mb-1 text-[#9fadbc]">Title</p>
        <Input 
          autoFocus
          value={newChecklistName}
          onChange={e => setNewChecklistName(e.target.value)}
          className="bg-[#22272b] border-[#38414a] text-white rounded-[3px] hover:border-[#5794f7] focus:border-[#5794f7]"
          style={{ backgroundColor: '#22272b', color: 'white' }}
        />
      </div>

      <div className="mb-5">
        <p className="text-[12px] font-bold mb-1 text-[#9fadbc]">Copy items from...</p>
        <Select
          defaultValue="(none)"
          className="w-full trello-select"
          suffixIcon={<span className="text-[#9fadbc] text-xs">▼</span>}
          options={[{ value: '(none)', label: '(none)' }]}
          style={{ width: '100%' }}
        />
      </div>

      <Button 
        type="primary" 
        className="bg-[#5794f7] border-none rounded-[3px] px-6 h-8 font-medium" 
        onClick={createChecklist}
      >
        Add
      </Button>
    </div>
  );

  return (
    <div 
      className="fixed inset-0 flex justify-center items-start overflow-y-auto pt-12 pb-12 z-50"
      style={{
        backgroundImage: `url(${bg})`,
        backgroundSize: "cover",
        backgroundPosition: "center"
      }}
    >
      <div className="absolute inset-0 bg-black/70"></div>

      <div className="relative bg-[#323940] w-full max-w-3xl rounded-xl shadow-2xl text-[#b6c2cf] min-h-[600px]">
        
        <button 
          onClick={() => navigate(-1)} 
          className="absolute right-4 top-4 hover:bg-[#ffffff1a] p-2 rounded-full transition-colors text-white"
        >
          <CloseOutlined className="text-lg" />
        </button>

        <div className="p-8">
          <div className="flex items-start gap-4 mb-8">
            <span className="text-xl mt-1">○</span>
            <div>
              <h2 className="text-xl font-bold text-white m-0 leading-tight">{card.name || "Loading..."}</h2>
              <p className="text-sm mt-1 text-[#9fadbc]">in list <span className="underline cursor-pointer">first week</span></p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-8">
            <div className="flex-grow">
              
              <div className="flex flex-wrap gap-2 mb-10 ml-10">
                <Button icon={<PlusOutlined />} className="bg-[#ffffff1a] border-none text-white">Add</Button>
                <Button icon={<TagOutlined />} className="bg-[#ffffff1a] border-none text-white">Labels</Button>
                <Button icon={<ClockCircleOutlined />} className="bg-[#ffffff1a] border-none text-white">Dates</Button>
                
                <Popover 
                  content={addChecklistContent} 
                  trigger="click" 
                  open={showAddPop} 
                  onOpenChange={setShowAddPop}
                  overlayInnerStyle={{ padding: 0, backgroundColor: 'transparent' }}
                  color="#282e33"
                >
                  <Button icon={<CheckSquareOutlined />} className="bg-[#ffffff1a] border-none text-white">Checklist</Button>
                </Popover>
                
                <Button icon={<UserOutlined />} className="bg-[#ffffff1a] border-none text-white">Members</Button>
              </div>

              <div className="flex gap-4 mb-10 ml-1">
                <AlignLeftOutlined className="text-xl mt-1 text-white" />
                <div className="w-full">
                  <h3 className="text-base font-bold text-white mb-3">Description</h3>
                  <div className="bg-[#ffffff0d] p-4 rounded-md min-h-[60px] text-sm text-[#b6c2cf] cursor-pointer">
                    Add a more detailed description...
                  </div>
                </div>
              </div>

              {checklists.map((cl) => (
                <div key={cl.id} className="mb-10">
                  <div className="flex items-center gap-4 mb-3 ml-1">
                    <CheckSquareOutlined className="text-xl text-white" />
                    <div className="flex justify-between items-center w-full">
                      <h3 className="text-base font-bold text-white m-0">{cl.name}</h3>
                      <Button size="small" onClick={() => deleteChecklist(cl.id)} className="bg-[#ffffff1a] border-none text-white rounded-[3px]">Delete</Button>
                    </div>
                  </div>

                  <div className="ml-11 mb-5">
                    <div className="flex items-center gap-3">
                      <span className="text-[11px] font-bold w-6 text-[#9fadbc]">{getProgress(cl.checkItems)}%</span>
                      <Progress 
                        percent={getProgress(cl.checkItems)} 
                        showInfo={false} 
                        strokeColor={getProgress(cl.checkItems) === 100 ? "#4bce97" : "#5794f7"}
                        trailColor="#ffffff1a"
                        className="flex-1 m-0"
                      />
                    </div>
                  </div>

                  <div className="ml-11 space-y-2">
                    {cl.checkItems.map((item) => (
                      <div key={item.id} className="flex items-center">
                        <Checkbox
                          checked={item.state === "complete"}
                          onChange={() => toggleItem(item.id, item.state)}
                          className={`text-[#b6c2cf] ${item.state === 'complete' ? 'line-through opacity-50' : ''}`}
                        >
                          <span className="ml-2 text-sm">{item.name}</span>
                        </Checkbox>
                      </div>
                    ))}

                    <div className="mt-4">
                {newItem[cl.id] !== undefined ? (
                  <div className="space-y-3">
                   
                    <Input.TextArea
                      autoFocus
                      placeholder="Add an item"
                      value={newItem[cl.id]}
                      onChange={e => setNewItem(prev => ({ ...prev, [cl.id]: e.target.value }))}
                      onPressEnter={() => addItem(cl.id)}
                      
                      className="bg-[#22272b] border-[#5794f7] text-white placeholder:text-[#9fadbc] rounded-[3px] hover:border-[#5794f7] focus:bg-[#22272b] focus:text-white"
                      style={{ 
                        backgroundColor: '#22272b', 
                        color: 'white', 
                        borderWidth: '2px' 
                      }}
                      autoSize={{ minRows: 2 }}
                    />
      
      
                        <div className="flex justify-between items-center">
                            <div className="flex gap-2 items-center">
                            <Button 
                                type="primary" 
                                className="bg-[#5794f7] border-none rounded-[3px] h-8 px-4" 
                                onClick={() => addItem(cl.id)}
                            >
                                Add
                            </Button>
                            <Button 
                                type="text" 
                                className="text-[#b6c2cf] hover:text-white" 
                                onClick={() => setNewItem(prev => ({ ...prev, [cl.id]: undefined }))}
                            >
                                Cancel
                            </Button>
                            </div>
                            
                            
                            <div className="flex gap-4 text-[#9fadbc]">
                            <div className="flex items-center gap-1 cursor-pointer hover:text-white text-sm">
                                <UserOutlined style={{ fontSize: '14px' }} /> <span>Assign</span>
                            </div>
                            <div className="flex items-center gap-1 cursor-pointer hover:text-white text-sm">
                                <ClockCircleOutlined style={{ fontSize: '14px' }} /> <span>Due date</span>
                            </div>
                            </div>
                        </div>
                        </div>
                    ) : (
                        <Button 
                        className="bg-[#ffffff1a] border-none text-[#b6c2cf] rounded-[3px] hover:bg-[#ffffff2a]"
                        onClick={() => setNewItem(prev => ({ ...prev, [cl.id]: "" }))}
                        >
                        Add an item
                        </Button>
                    )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckListPage;