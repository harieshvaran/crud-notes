import express from 'express';
import Note from '../models/note.js';
import { protect } from '../middleware/authMiddleware.js';  
const router = express.Router();
// GET notes

router.post('/', protect, async (req, res) => {
    try
    {
        const notes = await Note.find({createdBy: req.user._id})
        res.json(notes);

    }
    
    catch(error)
    {
        console.error(error);
        res.status(500).json({message: "Server Error"});
    }
})

// POST create a new note
router.post('/', protect, async (req, res) => {
    const {title, description} = req.body;
    
    try {
        if (!title || !description) {
            return res.status(400).json({ message: 'Please provide all required fields' });
        }
        const note = await Note.create({
            title,
            description,
            createdBy: req.user._id
        });
        res.status(201).json(note);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
});

//get a note by id
router.get('/:id', protect, async (req, res) => {
    try {   
        const note = await Note.findById(req.params.id);
        if (!note) {
            return res.status(404).json({ message: 'Note not found' });
        }
        
        if (note.createdBy.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        
        note.title = req.body.title || note.title;
        note.description = req.body.description || note.description;
        const updatedNote = await note.save();
        res.json(updatedNote);


    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }

});

// DELETE a note

router.delete('/:id', protect, async (req, res) => {
    try {
        const note = await Note.findById(req.params.id);
        if (!note) {
            return res.status(404).json({ message: 'Note not found' });
        }
        
        if (note.createdBy.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await note.remove();
        res.json({ message: 'Note removed' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
});
export default router;