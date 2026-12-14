import React from 'react'
import ReactDOM from 'react-dom/client'
import { useForm } from '@tanstack/react-form'


interface CommentsFormProps {
    post: number
}


export function CommentsForm(post:CommentsFormProps) {
    const form = useForm({
        defaultValues: {
            author: '',
            email:'',
            content: '',
            post: post
        },
        onSubmit: ({value}) => {
            
            console.log(value)
        }
    })



    return (
        <form
  onSubmit={(e) => {
    e.preventDefault()
    form.handleSubmit()
  }}
>
            <form.Field name="author" children={(field) => {
            return( 
                <>
            <input className='border-2 p-5 m-2' type="text" value={field.state.value} onChange={(e) => field.handleChange(e.target.value)}/>
            
            </>
            )
            }}  />

            <button type="submit">post</button>
       </form>
    )
}9