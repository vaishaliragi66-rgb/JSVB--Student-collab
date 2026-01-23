import { useEffect, useState } from "react"
import { useApp } from "../context/AppContext"
import { supabase } from "../lib/supabase"
import { Users, UserMinus } from "lucide-react"
import { toast } from "sonner"

export const FriendsList = () => {
  const { currentUser } = useApp()
  const [friends, setFriends] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!currentUser) return
    fetchFriends()

    // Subscribe to friend changes
    const channel = supabase
      .channel(`friends:${currentUser.id}`)
      .on("postgres_changes", {
        event: "*",
        schema: "public",
        table: "peer_connections",
        filter: `status=eq.accepted`,
      }, () => {
        fetchFriends()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [currentUser?.id])

  const fetchFriends = async () => {
    if (!currentUser) return

    try {
      const { data, error } = await supabase
        .from("peer_connections")
        .select("requester_id, receiver_id")
        .eq("status", "accepted")
        .or(
          `requester_id.eq.${currentUser.id},receiver_id.eq.${currentUser.id}`
        )

      if (error) throw error
      if (!data) return

      // Get friend IDs
      const friendIds = data.map((row) =>
        row.requester_id === currentUser.id ? row.receiver_id : row.requester_id
      )

      if (friendIds.length === 0) {
        setFriends([])
        return
      }

      // Fetch friend profiles
      const { data: profiles, error: profileError } = await supabase
        .from("users")
        .select("id, username, avatar, level")
        .in("id", friendIds)

      if (profileError) throw profileError
      setFriends(profiles || [])
    } catch (error: any) {
      console.error("Error fetching friends:", error)
      toast.error("Failed to load friends")
    }
  }

  const removeFriend = async (friendId: string) => {
    setLoading(true)
    try {
      const { error } = await supabase
        .from("peer_connections")
        .delete()
        .or(
          `and(requester_id.eq.${currentUser?.id},receiver_id.eq.${friendId}),and(requester_id.eq.${friendId},receiver_id.eq.${currentUser?.id})`
        )

      if (error) throw error
      toast.success("Friend removed")
      await fetchFriends()
    } catch (error: any) {
      toast.error(error.message || "Failed to remove friend")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
        <Users className="w-5 h-5 text-purple-600" />
        Friends ({friends.length})
      </h2>

      {friends.length === 0 && (
        <p className="text-gray-500 text-center py-4">No friends yet. Start adding friends!</p>
      )}

      <div className="space-y-3">
        {friends.map((friend) => (
          <div
            key={friend.id}
            className="flex items-center justify-between bg-gray-50 p-4 rounded-lg border border-gray-200 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-3 flex-1">
              {friend.avatar && (
                <img
                  src={friend.avatar}
                  alt={friend.username}
                  className="w-10 h-10 rounded-full"
                />
              )}
              <div>
                <p className="font-medium">@{friend.username}</p>
                {friend.level && (
                  <p className="text-xs text-gray-500">Level {friend.level}</p>
                )}
              </div>
            </div>
            <button
              onClick={() => removeFriend(friend.id)}
              disabled={loading}
              className="bg-red-100 hover:bg-red-200 text-red-600 p-2 rounded-lg transition-colors disabled:opacity-50"
              title="Remove friend"
            >
              <UserMinus className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
