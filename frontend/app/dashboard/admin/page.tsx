"use client";

import { ShieldCheck, UserCog, UserPlus, Users, Search, Users2, LogOut } from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation"; 

interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  teamId?: number;
}

interface Team {
  id: number;
  name: string;
  users: User[];
}

export default function AdminDashboard() {
  const router = useRouter(); 
  const [username, setUsername] = useState("");
  const [newRole, setNewRole] = useState("");
  const [searchedUser, setSearchedUser] = useState<User | null>(null);
  const [pendingUsers, setPendingUsers] = useState<User[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [newTeamName, setNewTeamName] = useState("");
  const [selectedTeam, setSelectedTeam] = useState("");
  const [selectedUser, setSelectedUser] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");
  const [isLoading, setIsLoading] = useState(false);
  const [tab, setTab] = useState<"pending" | "search" | "teams">("pending");

  const showMessage = (msg: string, type: "success" | "error" = "success") => {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => setMessage(""), 4000);
  };

  const fetchData = async () => {
    try {
      const [pendingRes, teamsRes] = await Promise.all([
        fetch("/api/admin/users/pending").then((res) => res.json()),
        fetch("/api/admin/teams").then((res) => res.json()),
      ]);
      if (pendingRes.success) setPendingUsers(pendingRes.users || []);
      if (teamsRes.success) setTeams(teamsRes.teams || []);
    } catch (err) {
      showMessage("Failed to load initial data", "error");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSearch = async () => {
    if (!username.trim()) {
      showMessage("Please enter a username", "error");
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch(`/api/admin/users/find?username=${username}`);
      const result = await res.json();
      if (result.success) {
        setSearchedUser(result.user);
        setNewRole(result.user.role);
      } else {
        showMessage(result.error || "User not found", "error");
        setSearchedUser(null);
      }
    } catch (err) {
      showMessage("An error occurred while searching", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRoleUpdate = async (username: string, role: string) => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/users/role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, newRole: role }),
      });
      const result = await res.json();
      if (result.success) {
        showMessage(result.message);
        if (searchedUser?.username === username) {
          setSearchedUser({ ...searchedUser, role });
        }
        if (role !== "Pending") {
          setPendingUsers((prev) => prev.filter((u) => u.username !== username));
        }
      } else {
        showMessage(result.error || "Failed to update role", "error");
      }
    } catch (err) {
      showMessage("An error occurred while updating role", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateTeam = async () => {
    if (!newTeamName.trim()) {
      showMessage("Please enter a team name", "error");
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/teams/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamName: newTeamName }),
      });
      const result = await res.json();
      if (result.success) {
        showMessage("Team created!");
        setNewTeamName("");
        await fetchData();
      } else {
        showMessage(result.error || "Failed to create team", "error");
      }
    } catch (err) {
      showMessage("An error occurred while creating team", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateUserTeam = async () => {
    if (!selectedUser || !selectedTeam) {
      showMessage("Please select both user and team", "error");
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/users/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: selectedUser, teamName: selectedTeam }),
      });
      const result = await res.json();
      if (result.success) {
        showMessage(result.message);
        await fetchData();
      } else {
        showMessage(result.error || "Failed to assign user", "error");
      }
    } catch (err) {
      showMessage("An error occurred while assigning user", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveUserFromTeam = async (username: string) => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/users/team/remove", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      });
      const result = await res.json();
      if (result.success) {
        showMessage(result.message);
        await fetchData();
      } else {
        showMessage(result.error || "Failed to remove user", "error");
      }
    } catch (err) {
      showMessage("An error occurred while removing user", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      const response = await fetch("/api/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) {
        throw new Error("Logout request failed");
      }
      router.push("/login"); 
    } catch (error) {
      console.error("Logout Error:", error);
      showMessage("Failed to logout", "error");
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-gray-800 to-gray-900 text-white">
      

      <ShieldCheck className="w-16 h-16 text-yellow-400 mb-4" />
      <h1 className="text-4xl font-bold">Admin Dashboard</h1>
      <p className="text-gray-300 mt-2 mb-8">Manage users, permissions, and system settings.</p>

      {/* Tabs */}
      <div className="flex mb-6 bg-gray-800 rounded-lg overflow-hidden">
        <button
          onClick={() => setTab("pending")}
          className={`px-6 py-3 flex items-center ${tab === "pending" ? "bg-yellow-700 text-white" : "bg-gray-700 text-gray-300"}`}
        >
          <UserPlus className="w-5 h-5 mr-2" />
          Pending Approvals
        </button>
        <button
          onClick={() => setTab("search")}
          className={`px-6 py-3 flex items-center ${tab === "search" ? "bg-yellow-700 text-white" : "bg-gray-700 text-gray-300"}`}
        >
          <Search className="w-5 h-5 mr-2" />
          User Search
        </button>
        <button
          onClick={() => setTab("teams")}
          className={`px-6 py-3 flex items-center ${tab === "teams" ? "bg-yellow-700 text-white" : "bg-gray-700 text-gray-300"}`}
        >
          <Users2 className="w-5 h-5 mr-2" />
          Teams
        </button>
      </div>

      {/* Message Display */}
      {message && (
        <div
          className={`mb-4 p-4 rounded-md ${
            messageType === "success" ? "bg-green-600" : "bg-red-600"
          }`}
        >
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-5xl">
        {/* Left column: User Role Management */}
        <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
          {tab === "pending" ? (
            <>
              <div className="flex items-center mb-4">
                <UserPlus className="w-6 h-6 text-yellow-400 mr-2" />
                <h2 className="text-xl font-semibold">Pending Role Assignments</h2>
              </div>
              {pendingUsers.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <Users className="w-12 h-12 mb-3 mx-auto" />
                  <p>No pending users at this time</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingUsers.map((user) => (
                    <div key={user.id} className="p-4 border border-gray-700 rounded-md">
                      <div className="grid grid-cols-2 gap-2 mb-4">
                        <p className="text-sm text-gray-400">Username:</p>
                        <p>{user.username}</p>
                        <p className="text-sm text-gray-400">Email:</p>
                        <p>{user.email}</p>
                        <p className="text-sm text-gray-400">Status:</p>
                        <p className="text-amber-400">Awaiting Role Assignment</p>
                      </div>
                      <div className="flex flex-col space-y-2">
                        <label className="text-sm text-gray-300">acl Assign Role</label>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleRoleUpdate(user.username, "Security Engineer")}
                            disabled={isLoading}
                            className="flex-1 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-md transition-colors disabled:opacity-50"
                          >
                            Security
                          </button>
                          <button
                            onClick={() => handleRoleUpdate(user.username, "Software Engineer")}
                            disabled={isLoading}
                            className="flex-1 py-2 bg-green-600 hover:bg-green-500 text-white rounded-md transition-colors disabled:opacity-50"
                          >
                            Software
                          </button>
                          <button
                            onClick={() => handleRoleUpdate(user.username, "Manager")}
                            disabled={isLoading}
                            className="flex-1 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-md transition-colors disabled:opacity-50"
                          >
                            Manager
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : tab === "search" ? (
            <>
              <div className="flex items-center mb-4">
                <UserCog className="w-6 h-6 text-yellow-400 mr-2" />
                <h2 className="text-xl font-semibold">User Role Management</h2>
              </div>
              <div className="space-y-4">
                <div className="flex flex-col space-y-2">
                  <label htmlFor="username" className="text-sm text-gray-300">
                    Username
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      id="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="flex-1 px-3 py-2 bg-gray-700 rounded-md text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                      placeholder="Enter username"
                    />
                    <button
                      onClick={handleSearch}
                      disabled={isLoading}
                      className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-md transition-colors disabled:opacity-50"
                    >
                      {isLoading ? "Searching..." : "Search"}
                    </button>
                  </div>
                </div>
                {searchedUser && (
                  <div className="space-y-4 mt-4 p-4 border border-gray-700 rounded-md">
                    <div className="grid grid-cols-2 gap-2">
                      <p className="text-sm text-gray-400">Username:</p>
                      <p>{searchedUser.username}</p>
                      <p className="text-sm text-gray-400">Email:</p>
                      <p>{searchedUser.email}</p>
                      <p className="text-sm text-gray-400">Current Role:</p>
                      <p>{searchedUser.role}</p>
                    </div>
                    <div className="flex flex-col space-y-2">
                      <label htmlFor="role" className="text-sm text-gray-300">
                        New Role
                      </label>
                      <select
                        id="role"
                        value={newRole}
                        onChange={(e) => setNewRole(e.target.value)}
                        className="px-3 py-2 bg-gray-700 rounded-md text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Security Engineer">Security Engineer</option>
                        <option value="Software Engineer">Software Engineer</option>
                        <option value="Manager">Manager</option>
                        <option value="Admin">Admin</option>
                      </select>
                    </div>
                    <button
                      onClick={() => handleRoleUpdate(searchedUser.username, newRole)}
                      disabled={isLoading || newRole === searchedUser.role}
                      className="w-full px-4 py-2 bg-yellow-600 hover:bg-yellow-500 text-white rounded-md transition-colors disabled:opacity-50"
                    >
                      {isLoading ? "Updating..." : "Update Role"}
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center mb-4">
                <Users2 className="w-6 h-6 text-yellow-400 mr-2" />
                <h2 className="text-xl font-semibold">Team Management</h2>
              </div>
              {/* Create New Team */}
              <div className="mb-6 p-4 border border-gray-700 rounded-md">
                <h3 className="text-lg font-semibold mb-2">Create New Team</h3>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={newTeamName}
                    onChange={(e) => setNewTeamName(e.target.value)}
                    className="flex-1 px-3 py-2 bg-gray-700 rounded-md text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    placeholder="Enter team name"
                  />
                  <button
                    onClick={handleCreateTeam}
                    disabled={isLoading}
                    className="px-4 py-2 bg-green-600 hover:bg-green-500 text-white rounded-md transition-colors disabled:opacity-50"
                  >
                    Create
                  </button>
                </div>
              </div>
              {/* Assign User to Team */}
              <div className="mb-6 p-4 border border-gray-700 rounded-md">
                <h3 className="text-lg font-semibold mb-2">Assign User to Team</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-300 mb-1">Select User</label>
                    <select
                      value={selectedUser}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                        setSelectedUser(e.target.value)
                      }
                      className="w-full px-3 py-2 bg-gray-700 rounded-md text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    >
                      <option value="">Select a user</option>
                      {teams
                        .flatMap((team) => team.users)
                        .map((user) => (
                          <option key={user.id} value={user.username}>
                            {user.username} ({user.role})
                          </option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-300 mb-1">Select Team</label>
                    <select
                      value={selectedTeam}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                        setSelectedTeam(e.target.value)
                      }
                      className="w-full px-3 py-2 bg-gray-700 rounded-md text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    >
                      <option value="">Select a team</option>
                      {teams.map((team) => (
                        <option key={team.id} value={team.name}>
                          {team.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    onClick={handleUpdateUserTeam}
                    disabled={isLoading}
                    className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-md transition-colors disabled:opacity-50"
                  >
                    Assign to Team
                  </button>
                </div>
              </div>
              {/* Teams List */}
              <div>
                <h3 className="text-lg font-semibold mb-2">Teams</h3>
                <div className="space-y-4">
                  {teams.map((team) => (
                    <div key={team.id} className="p-4 border border-gray-700 rounded-md">
                      <h4 className="font-semibold mb-2">{team.name}</h4>
                      <div className="space-y-2">
                        {team.users.map((user) => (
                          <div key={user.id} className="flex items-center justify-between">
                            <span>
                              {user.username} ({user.role})
                            </span>
                            <button
                              onClick={() => handleRemoveUserFromTeam(user.username)}
                              disabled={isLoading}
                              className="px-2 py-1 text-sm bg-red-600 hover:bg-red-500 text-white rounded-md transition-colors disabled:opacity-50"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
        {/* Right column: Grafana and other links */}
        <div className="bg-gray-800 p-6 rounded-xl shadow-lg flex flex-col items-center justify-center">
          <h2 className="text-xl font-semibold mb-6">System Analytics</h2>
          <Link
            href="http://172.20.10.12:4000/d/admin-dashboard/admin-dashboard?orgId=1&from=now-6h&to=now&timezone=browser"
            target="_blank"
          >
            <button className="px-6 py-3 bg-gray-700 text-white font-semibold rounded-lg shadow-lg transition-all duration-300 ease-in-out transform hover:bg-gray-500 hover:scale-105 mb-4 w-60">
              Open Security Dashboard
            </button>
          </Link>
          <Link href="http://172.20.10.3:4000/dashboards" target="_blank">
            <button className="px-6 py-3 bg-gray-700 text-white font-semibold rounded-lg shadow-lg transition-all duration-300 ease-in-out transform hover:bg-gray-500 hover:scale-105 w-60">
              Browse All Dashboards
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}