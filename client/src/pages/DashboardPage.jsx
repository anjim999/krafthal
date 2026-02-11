import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import {
  Calendar as CalendarIcon,
  Clock,
  Plus,
  Trash2,
  LogOut,
  User,
  MoreVertical
} from 'lucide-react';
import api from '../api/axios';
import { toast } from 'react-hot-toast';
import { MeetingModal } from '../components/MeetingModal';

export const DashboardPage = () => {
  const { user, logout } = useAuth();
  const [meetings, setMeetings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchMeetings = async () => {
    try {
      setIsLoading(true);
      const { data } = await api.get('/meetings');
      // Ensure meetings is an array even if API returns null/undefined
      const meetingList = data?.data?.meetings || [];
      setMeetings(meetingList);
    } catch (error) {
      console.error('Fetch error:', error);
      toast.error('Failed to load meetings');
      setMeetings([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMeetings();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this meeting?')) return;
    try {
      await api.delete(`/meetings/${id}`);
      toast.success('Meeting cancelled');
      fetchMeetings();
    } catch (error) {
      toast.error('Failed to cancel meeting');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <CalendarIcon className="h-8 w-8 text-indigo-600" />
                <span className="ml-2 text-xl font-bold text-gray-900 tracking-tight">KraftCal</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-sm text-gray-500 bg-gray-50 px-3 py-1.5 rounded-full">
                <User className="h-4 w-4" />
                <span className="font-medium">{user?.name}</span>
              </div>
              <button
                onClick={logout}
                className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-gray-500 hover:text-gray-700 focus:outline-none transition-colors"
                title="Sign out"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="md:flex md:items-center md:justify-between mb-8">
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
              Your Schedule
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Manage your upcoming meetings and events efficiently.
            </p>
          </div>
          <div className="mt-4 flex md:mt-0 md:ml-4">
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all transform hover:scale-105 active:scale-95"
            >
              <Plus className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
              New Meeting
            </button>
          </div>
        </div>

        {/* Meeting List */}
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          </div>
        ) : meetings.length > 0 ? (
          <div className="bg-white shadow overflow-hidden sm:rounded-lg border border-gray-100">
            <ul className="divide-y divide-gray-200">
              {meetings.map((meeting) => (
                <li key={meeting.id} className="hover:bg-gray-50 transition-colors duration-150 ease-in-out">
                  <div className="px-4 py-5 sm:px-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center min-w-0 flex-1">
                        <div className="flex-shrink-0">
                          <div className="h-12 w-12 rounded-full bg-indigo-100 flex items-center justify-center">
                            <CalendarIcon className="h-6 w-6 text-indigo-600" />
                          </div>
                        </div>
                        <div className="ml-4 truncate">
                          <div className="flex text-lg font-medium text-indigo-600 truncate">
                            {meeting.title}
                          </div>
                          <div className="mt-1 flex items-center text-sm text-gray-500">
                            <Clock className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                            <p>
                              {format(new Date(meeting.startTime), 'PPP')} &bull;{' '}
                              {format(new Date(meeting.startTime), 'p')} - {format(new Date(meeting.endTime), 'p')}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="ml-4 flex-shrink-0 flex items-center space-x-4">
                         <div className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            new Date(meeting.startTime) < new Date()
                              ? 'bg-gray-100 text-gray-800' // Past
                              : 'bg-green-100 text-green-800' // Upcoming
                          }`}>
                            {new Date(meeting.startTime) < new Date() ? 'Completed' : 'Upcoming'}
                         </div>
                        <button
                          onClick={() => handleDelete(meeting.id)}
                          className="text-gray-400 hover:text-red-600 transition-colors p-2 rounded-full hover:bg-red-50"
                          title="Cancel Meeting"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                    {meeting.description && (
                      <div className="mt-2 text-sm text-gray-500 ml-16">
                        <p>{meeting.description}</p>
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="text-center py-24 bg-white rounded-lg border-2 border-dashed border-gray-200">
            <CalendarIcon className="mx-auto h-12 w-12 text-gray-300" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No meetings scheduled</h3>
            <p className="mt-1 text-sm text-gray-500">Get started by creating a new meeting.</p>
            <div className="mt-6">
              <button
                onClick={() => setIsModalOpen(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <Plus className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
                Schedule Meeting
              </button>
            </div>
          </div>
        )}
      </main>

      {/* New Meeting Modal */}
      <MeetingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => {
          fetchMeetings();
          setIsModalOpen(false);
        }}
      />
    </div>
  );
};
