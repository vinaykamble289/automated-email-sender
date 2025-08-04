import React, { useState, useEffect } from 'react';
import { getPersonList, updatePerson, deletePerson } from '../api/api';

const PersonList = () => {
    const [persons, setPersons] = useState([]);
    const [filteredPersons, setFilteredPersons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [editingPerson, setEditingPerson] = useState(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
    const [updateMessage, setUpdateMessage] = useState('');
    const [showUpdateMessage, setShowUpdateMessage] = useState(false);

    const fetchPersons = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await getPersonList();
            const personsData = data.persons || data || [];
            setPersons(personsData);
            setFilteredPersons(personsData);
        } catch (err) {
            setError('Failed to fetch person list. Please try again.');
            console.error('Error fetching persons:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPersons();
    }, []);

    useEffect(() => {
        const filtered = persons.filter(person =>
            person.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            person.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            person.interests?.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredPersons(filtered);
    }, [searchTerm, persons]);

    const handleRefresh = () => {
        fetchPersons();
    };

    const handleDownload = () => {
        const formatDate = (dateString) => {
            if (!dateString) return 'N/A';
            try {
                const date = new Date(dateString);
                if (isNaN(date.getTime())) return 'N/A';
                return date.toLocaleDateString('en-GB'); // dd/mm/yyyy format
            } catch {
                return 'N/A';
            }
        };

        const csvContent = [
            ['ID', 'Name', 'Email', 'Age', 'Phone', 'Interests', 'Job', 'Added Date'],
            ...filteredPersons.map(person => [
                person._id || person.id || 'N/A',
                person.name || 'N/A',
                person.email || 'N/A',
                person.age || 'N/A',
                person.phone || 'N/A',
                person.interests || 'N/A',
                person.job || 'N/A',
                formatDate(person.createdAt)
            ])
        ].map(row => row.map(field => `"${field}"`).join(',')).join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `persons_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    };

    const handleEdit = (person) => {
        setEditingPerson({ ...person });
    };

    const handleUpdate = async () => {
        try {
            const personId = editingPerson._id || editingPerson.id;
            if (!personId) {
                alert('Error: Person ID not found. Please try refreshing the page.');
                return;
            }
            
            const response = await updatePerson(personId, editingPerson);
            setEditingPerson(null);
            fetchPersons(); // Refresh the list
            
            // Show success message
            setUpdateMessage('Data updated successfully!');
            setShowUpdateMessage(true);
            
            // Hide message after 3 seconds
            setTimeout(() => {
                setShowUpdateMessage(false);
                setUpdateMessage('');
            }, 3000);
            
        } catch (err) {
            console.error('Error updating person:', err);
            const errorMessage = err.message || 'Failed to update person. Please try again.';
            alert(`Error: ${errorMessage}`);
        }
    };

    const handleDelete = async (personId) => {
        try {
            if (!personId) {
                alert('Error: Person ID not found. Please try refreshing the page.');
                return;
            }
            
            const response = await deletePerson(personId);
            setShowDeleteConfirm(null);
            fetchPersons(); // Refresh the list
            alert('Person deleted successfully!');
        } catch (err) {
            console.error('Error deleting person:', err);
            const errorMessage = err.message || 'Failed to delete person. Please try again.';
            alert(`Error: ${errorMessage}`);
        }
    };

    if (loading) {
        return (
            <div className="w-full bg-white rounded-lg shadow-lg p-6 transition-all duration-300">
                <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <span className="ml-2 text-gray-600">Loading persons...</span>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="w-full bg-white rounded-lg shadow-lg p-6 transition-all duration-300">
                <div className="text-center py-8">
                    <p className="text-red-600 mb-4">{error}</p>
                    <button
                        onClick={handleRefresh}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <>
            <div className="w-full bg-white rounded-lg shadow-lg transition-all duration-300">
                {/* Header */}
                <div className="bg-gradient-to-r from-green-600 to-green-700 text-white px-6 py-4 rounded-t-lg">
                    <div className="flex justify-between items-center">
                        <div>
                            <h2 className="text-xl font-semibold">Person Database</h2>
                            <p className="text-green-100 text-sm">List of all persons in the system</p>
                        </div>
                        <div className="flex space-x-2">
                            <button
                                onClick={handleDownload}
                                className="px-4 py-2 bg-green-800 text-white rounded-lg hover:bg-green-900 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all duration-200 transform hover:scale-105"
                            >
                                Download CSV
                            </button>
                            <button
                                onClick={handleRefresh}
                                className="px-4 py-2 bg-green-800 text-white rounded-lg hover:bg-green-900 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all duration-200 transform hover:scale-105"
                            >
                                Refresh
                            </button>
                        </div>
                    </div>
                </div>

                {/* Search Bar */}
                <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                    <div className="flex items-center space-x-4">
                        <div className="flex-1">
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search by name, email, or interests..."
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                            />
                        </div>
                        <div className="text-sm text-gray-600">
                            {filteredPersons.length} of {persons.length} persons
                        </div>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    {filteredPersons.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                            {persons.length === 0 ? (
                                <>
                                    <p>No persons found in the database.</p>
                                    <p className="text-sm mt-2">Use the chat interface to add new persons.</p>
                                </>
                            ) : (
                                <>
                                    <p>No persons match your search.</p>
                                    <p className="text-sm mt-2">Try a different search term.</p>
                                </>
                            )}
                        </div>
                    ) : (
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Name
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Email
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Age
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Phone
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Interests
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Job
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Added Date
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredPersons.map((person, index) => (
                                    <tr key={person._id || person.id || index} className="hover:bg-gray-50 transition-colors duration-200">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">
                                                {person.name || 'N/A'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {person.email || 'N/A'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {person.age || 'N/A'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {person.phone || 'N/A'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900 max-w-xs truncate" title={person.interests || 'N/A'}>
                                                {person.interests || 'N/A'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {person.job || 'N/A'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {person.createdAt
                                                    ? new Date(person.createdAt).toLocaleDateString('en-GB')
                                                    : 'N/A'
                                                }
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex space-x-2">
                                                <button
                                                    onClick={() => handleEdit(person)}
                                                    className="px-2 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => setShowDeleteConfirm(person._id || person.id)}
                                                    className="px-2 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Footer */}
                <div className="bg-gray-50 px-6 py-3 rounded-b-lg">
                    <p className="text-sm text-gray-600">
                        Showing {filteredPersons.length} of {persons.length} persons
                    </p>
                </div>
            </div>

            {/* Edit Modal */}
            {editingPerson && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
                        <h3 className="text-lg font-semibold mb-4">Edit Person</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                                <input
                                    type="text"
                                    value={editingPerson.name || ''}
                                    onChange={(e) => setEditingPerson({ ...editingPerson, name: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                <input
                                    type="email"
                                    value={editingPerson.email || ''}
                                    onChange={(e) => setEditingPerson({ ...editingPerson, email: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
                                <input
                                    type="number"
                                    value={editingPerson.age || ''}
                                    onChange={(e) => setEditingPerson({ ...editingPerson, age: parseInt(e.target.value) || '' })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                                <input
                                    type="text"
                                    value={editingPerson.phone || ''}
                                    onChange={(e) => setEditingPerson({ ...editingPerson, phone: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Interests</label>
                                <input
                                    type="text"
                                    value={editingPerson.interests || ''}
                                    onChange={(e) => setEditingPerson({ ...editingPerson, interests: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Technology, Reading, Travel"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Job</label>
                                <input
                                    type="text"
                                    value={editingPerson.job || ''}
                                    onChange={(e) => setEditingPerson({ ...editingPerson, job: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Software Engineer"
                                />
                            </div>
                        </div>
                        <div className="flex justify-end space-x-3 mt-6">
                            <button
                                onClick={() => setEditingPerson(null)}
                                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleUpdate}
                                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                            >
                                Update
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteConfirm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
                        <h3 className="text-lg font-semibold mb-4">Confirm Delete</h3>
                        <p className="text-gray-600 mb-6">
                            Are you sure you want to delete this person? This action cannot be undone.
                        </p>
                        <div className="flex justify-end space-x-3">
                            <button
                                onClick={() => setShowDeleteConfirm(null)}
                                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => handleDelete(showDeleteConfirm)}
                                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default PersonList;
