import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { deleteProtected, getProtected, postProtected, putProtected } from '../../services/api.services'

export const mailingListSlice = createSlice({
    name: 'mailing-list',
    initialState: {
        mailingList: [],
        status: 'idle',
        error: null
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(getMailingList.pending, (state) => {
                state.loading = true;
                state.status = 'pending'
            })
            .addCase(getMailingList.fulfilled, (state, action) => {
                state.loading = false;
                state.status = 'fulfilled'
                state.mailingList = action.payload;
            })
            .addCase(getMailingList.rejected, (state, action) => {
                state.loading = false;
                state.status = 'rejected'
                state.error = action.error.message;
            })
            .addCase(addPersonToMailingList.pending, (state) => {
                state.loading = true;
            })
            .addCase(addPersonToMailingList.fulfilled, (state, action) => {
                state.loading = false;
                state.mailingList.push(action.payload);
            })
            .addCase(addPersonToMailingList.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })
            .addCase(updatePersonOnMailingList.pending, (state) => {
                state.loading = true;
            })
            .addCase(updatePersonOnMailingList.fulfilled, (state, action) => {
                state.loading = false;
                const index = state.mailingList.findIndex(person => person.id === action.payload.id)
                if (index !== -1) {
                    state.mailingList[index] = action.payload
                }
            })
            .addCase(updatePersonOnMailingList.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })
            .addCase(deletePersonFromMailingList.pending, (state) => {
                state.loading = true;
            })
            .addCase(deletePersonFromMailingList.fulfilled, (state, action) => {
                state.loading = false;
                state.mailingList = state.mailingList.filter(person => person.id !== action.payload.id)
            })
            .addCase(deletePersonFromMailingList.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })
    },
})

export const getMailingList = createAsyncThunk('mailing-list/getMailingList', async () => {
    const response = await getProtected('/mailing-list')
    return response
})

export const addPersonToMailingList = createAsyncThunk('mailing-list/addPerson', async (person) => {
    const response = await postProtected('/mailing-list', person)
    return response
})

export const updatePersonOnMailingList = createAsyncThunk('mailing-list/updatePerson', async (person) => {
    const response = await putProtected(`/mailing-list/${person.id}`, person)
    return response
})

export const deletePersonOnMailingList = createAsyncThunk('mailing-list/deletePerson', async (person) => {
    const response = await deleteProtected(`/mailing-list/${person.id}`)
    return response
})

export const selectMailingList = state => state.mailingList.mailingList

export const selectPersonById = (state, personId) => state.mailingList.mailingList.find(person => person.id === personId)

export default mailingListSlice.reducer