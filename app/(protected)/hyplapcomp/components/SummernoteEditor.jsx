// import { useCallback, useEffect, useRef } from 'react';
// import $ from 'jquery';
// import 'summernote/dist/summernote-lite.css';
// import 'summernote/dist/summernote-lite.js';

// export default function SummernoteEditor({
//   id,
//   name,
//   placeholder,
//   onChange,
//   onBlur,
//   value, // Value from react-hook-form
//   height = 250,
// }) {
//   const textAreaRef = useRef(null);
//   const isInitialized = useRef(false);
//   const currentSummernoteValue = useRef('');
//   const summernoteInstance = useRef(null);

//   // Memoize the onChange handler for Summernote's internal changes
//   const handleEditorChange = useCallback(
//     (contents) => {
//       // Update our internal ref for Summernote's content
//       currentSummernoteValue.current = contents;
//       // Propagate the change to react-hook-form
//       if (onChange) {
//         onChange(contents);
//       }
//     },
//     [onChange],
//   );

//   // Memoize the onBlur handler for Summernote
//   const handleEditorBlur = useCallback(() => {
//     if (onBlur) {
//       onBlur(); // Call react-hook-form's onBlur
//     }
//   }, [onBlur]);

//   useEffect(() => {
//     // Only initialize Summernote once
//     if (!isInitialized.current && textAreaRef.current) {
//       $(textAreaRef.current).summernote({
//         placeholder,
//         tabsize: 2,
//         height,
//         toolbar: [
//           ['style', ['bold', 'italic', 'underline', 'clear']],
//           ['font', ['strikethrough', 'superscript', 'subscript', 'fontname']],
//           ['para', ['ul', 'ol', 'paragraph']],
//           ['height', ['height']],
//           ['color', ['color']],
//           ['view', ['codeview']],
//           ['insert', ['link', 'picture']],
//           ['fontsize', ['fontsize']],
//         ],
//         // fontNames: [
//         //   'Arial',
//         //   'Arial Black',
//         //   'Comic Sans MS',
//         //   'Poppins',
//         //   'Courier New',
//         //   'Times New Roman',
//         //   'Verdana',
//         //   'sans-serif',
//         // ],
//         fontNames: ['Inter'],
//         fontNamesIgnoreCheck: ['Inter'],
//         fontSizes: [
//           '8',
//           '9',
//           '10',
//           '11',
//           '12',
//           '14',
//           '16',
//           '18',
//           '20',
//           '22',
//           '24',
//           '28',
//           '32',
//           '36',
//           '40',
//           '44',
//           '48',
//         ],
//         callbacks: {
//           onChange: handleEditorChange,
//           onBlur: handleEditorBlur,
//           onInit: function () {
//             // Set the initial value from props after Summernote is ready
//             // This is crucial for initial load
//             if (value !== undefined && value !== null) {
//               $(textAreaRef.current).summernote('code', value);
//               currentSummernoteValue.current = value; // Sync internal ref
//             }
//           },
//         },
//       });
//       summernoteInstance.current = $(textAreaRef.current); // Store the instance
//       isInitialized.current = true;
//     }

//     // Cleanup when component unmounts
//     return () => {
//       if (isInitialized.current && summernoteInstance.current) {
//         summernoteInstance.current.summernote('destroy');
//         isInitialized.current = false;
//         summernoteInstance.current = null;
//       }
//     };
//   }, [handleEditorChange, handleEditorBlur]); // Dependencies: only re-run if handlers change (which they won't due to useCallback)

//   // This useEffect ensures Summernote's displayed content matches react-hook-form's 'value'
//   // ONLY if the change originated externally (i.e., not from Summernote's own onChange)
//   useEffect(() => {
//     if (isInitialized.current && summernoteInstance.current) {
//       // Check if the value from react-hook-form differs from Summernote's current content
//       // AND if the change wasn't initiated by Summernote itself (i.e., user typing)
//       if (value !== currentSummernoteValue.current) {
//         summernoteInstance.current.summernote('code', value || '');
//         currentSummernoteValue.current = value || ''; // Keep internal ref in sync
//       }
//     }
//   }, [value]); // Re-run whenever the 'value' prop from react-hook-form changes

//   return (
//     <div>
//       <textarea
//         ref={textAreaRef}
//         id={id}
//         name={name}
//         placeholder={placeholder}
//         className="form-control"
//       />
//     </div>
//   );
// }

import { useCallback, useEffect, useRef } from 'react';
import $ from 'jquery';
import 'summernote/dist/summernote-lite.css';
import 'summernote/dist/summernote-lite.js';

export default function SummernoteEditor({
  id,
  name,
  placeholder,
  onChange,
  onBlur,
  value, // Value from react-hook-form
  height = 250,
}) {
  const textAreaRef = useRef(null);
  const isInitialized = useRef(false);
  const currentSummernoteValue = useRef('');
  const summernoteInstance = useRef(null);
  const onChangeRef = useRef(onChange);
  const onBlurRef = useRef(onBlur);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    onBlurRef.current = onBlur;
  }, [onBlur]);

  // Memoize the onChange handler for Summernote's internal changes
  const handleEditorChange = useCallback((contents) => {
    if (contents === currentSummernoteValue.current) return;
    currentSummernoteValue.current = contents;
    if (onChangeRef.current) {
      onChangeRef.current(contents);
    }
  }, []);

  // Memoize the onBlur handler for Summernote
  const handleEditorBlur = useCallback(() => {
    if (onBlurRef.current) {
      onBlurRef.current();
    }
  }, []);

  useEffect(() => {
    // Only initialize Summernote once
    if (!isInitialized.current && textAreaRef.current) {
      $(textAreaRef.current).summernote({
        placeholder,
        tabsize: 2,
        height,
        toolbar: [
          ['style', ['bold', 'italic', 'underline', 'clear']],
          // Remove 'fontname' from the toolbar to hide font dropdown
          ['font', ['strikethrough', 'superscript', 'subscript']],
          ['para', ['ul', 'ol', 'paragraph']],
          ['height', ['height']],
          ['color', ['color']],
          ['view', ['codeview']],
          ['insert', ['link',]],
          ['fontsize', ['fontsize']],
        ],
        // Comment out or remove fontNames to prevent font dropdown
        // fontNames: [],
        // fontNamesIgnoreCheck: [],
        fontSizes: [
          '8',
          '9',
          '10',
          '11',
          '12',
          '14',
          '16',
          '18',
          '20',
          '22',
          '24',
          '28',
          '32',
          '36',
          '40',
          '44',
          '48',
        ],
        // Add custom CSS to enforce Inter font
        callbacks: {
          onInit: function () {
            // Set Inter font for the editor content area
            $('.note-editable').css('font-family', 'Inter, sans-serif');

            // Set the initial value from props after Summernote is ready
            if (value !== undefined && value !== null) {
              $(textAreaRef.current).summernote('code', value);
              currentSummernoteValue.current = value;
            }
          },
          onChange: handleEditorChange,
          onBlur: handleEditorBlur,
        },
      });

      summernoteInstance.current = $(textAreaRef.current);
      isInitialized.current = true;
    }

    // Cleanup when component unmounts
    return () => {
      if (isInitialized.current && summernoteInstance.current) {
        summernoteInstance.current.summernote('destroy');
        isInitialized.current = false;
        summernoteInstance.current = null;
      }
    };
  }, [handleEditorChange, handleEditorBlur]); // Dependencies: only re-run if handlers change

  // This useEffect ensures Summernote's displayed content matches react-hook-form's 'value'
  // ONLY if the change originated externally (i.e., not from Summernote's own onChange)
  useEffect(() => {
    if (isInitialized.current && summernoteInstance.current) {
      // Check if the value from react-hook-form differs from Summernote's current content
      if (value !== currentSummernoteValue.current) {
        summernoteInstance.current.summernote('code', value || '');
        currentSummernoteValue.current = value || ''; // Keep internal ref in sync
      }
    }
  }, [value]); // Re-run whenever the 'value' prop from react-hook-form changes

  return (
    <div>
      <textarea
        ref={textAreaRef}
        id={id}
        name={name}
        placeholder={placeholder}
        className="form-control"
      />
    </div>
  );
}

export const stripHtml = (html) => {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .trim();
};