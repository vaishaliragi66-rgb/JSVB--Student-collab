import { useState } from "react"
import { useApp } from "../context/AppContext"
import { supabase } from "../lib/supabase"
import { toast } from "sonner"
import { UserPlus } from "lucide-react"

export const AddFriend = () => {
  const { currentUser } = useApp()
  const [username, setUsername] = useState("")
  const [loading, setLoading] = useState(false)

  const sendRequest = async () => {
    if (!username.trim() || !currentUser) return

    setLoading(true)
    try {
      // 1. Find user by username
      const { data: user, error: userError } = await supabase
        .from("users")
        .select("id, username")
        .eq("username", username)
        .single()

      if (userError || !user) {
        toast.error("User not found")
        return
      }

      if (user.id === currentUser.id) {
        toast.error("You cannot add yourself")
        return
      }

      // 2. Check existing connection
      const { data: existing } = await supabase
        .from("peer_connections")
        .select("*")
        .or(
          `and(requester_id.eq.${currentUser.id},receiver_id.eq.${user.id}),and(requester_id.eq.${user.id},receiver_id.eq.${currentUser.id})`
        )

      if (existing && existing.length > 0) {
        toast.error("Friend request already exists")
        return
      }

      // 3. Insert friend request
      const { error: insertError } = await supabase
        .from("peer_connections")
        .insert({
          requester_id: currentUser.id,
          receiver_id: user.id,
          status: "pending",
        })

      if (insertError) throw insertError

      // 4. Create notification
      await supabase.from("notifications").insert({
        user_id: user.id,
        type: "friend_request",
        title: "Friend Request",
        message: `${currentUser.username} sent you a friend request`,
        read: false,
        timestamp: new Date().toISOString(),
      })

      toast.success("Friend request sent!")
      setUsername("")
    } catch (error: any) {
      toast.error(error.message || "Failed to send friend request")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
        <UserPlus className="w-5 h-5 text-purple-600" />
        Add Friend
      </h2>
      <div className="flex gap-2">
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && sendRequest()}
          placeholder="Enter username"
          className="flex-1 border border-gray-300 px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          disabled={loading}
        />
        <button
          onClick={sendRequest}
          disabled={loading}
          className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
        >
          {loading ? "Sending..." : "Send"}
        </button>
      </div>
    </div>
  )
}
