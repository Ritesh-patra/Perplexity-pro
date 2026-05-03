import React from 'react'
import { useSelector } from 'react-redux';

const Dashboard = () => {
    const user = useSelector((state) => state.auth.user)
    console.log("User in Dashboard:", user); // 👈 debug
  return (
    <div>Dashboard</div>
  )
}

export default Dashboard