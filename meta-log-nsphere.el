;;; meta-log-nsphere.el --- Geometric vocabulary extension for meta-log

;; Copyright (C) 2025 Merkaba-Metatron Project
;; Author: Merkaba-Metatron Team
;; Version: 1.0.0
;; Package-Requires: ((meta-log "1.0") (request "0.3.0"))
;; Keywords: geometry, n-sphere, metaverse, natural-language

;; This file extends meta-log with geometric natural language patterns
;; for interacting with the Merkaba-Metatron n-sphere framework.

;;; Commentary:

;; This module provides:
;; 1. Natural language patterns for geometric operations
;; 2. M-expression commands for dimensional transformations
;; 3. EOE JSON-RPC integration for actual operations
;; 4. Polytope decomposition commands
;; 5. Exceptional Lie group operations

;;; Code:

(require 'meta-log-core)
(require 'meta-log-m-expression)
(require 'meta-log-natural-language)
(require 'request)

;;; Configuration

(defcustom meta-log-eoe-server-url "http://localhost:8080"
  "URL of the EOE JSON-RPC server."
  :type 'string
  :group 'meta-log-nsphere)

(defcustom meta-log-eoe-timeout 30
  "Timeout in seconds for EOE JSON-RPC calls."
  :type 'integer
  :group 'meta-log-nsphere)

;;; Geometric Natural Language Patterns

(defvar meta-log-geometry-patterns
  "Natural language patterns for geometric operations."
  '(;; Dimensional operations
    ("project\\s+\\(?:.*\\)?\\s+from\\s+\\([0-9]+\\)D\\s+to\\s+\\([0-9]+\\)D"
     . meta-log-geometry-project-dimension)
    ("descend\\s+dimension\\s+from\\s+E\\([0-9]+\\)"
     . meta-log-geometry-dimensional-descent)
    ("ascend\\s+dimension\\s+to\\s+\\([0-9]+\\)D"
     . meta-log-geometry-dimensional-ascent)
    
    ;; BQF operations
    ("apply\\s+\\(euclidean\\|minkowski\\|lorentz\\)\\s+form"
     . meta-log-geometry-apply-bqf)
    ("transform\\s+.*\\s+signature\\s+from\\s+\\(.*\\)\\s+to\\s+\\(.*\\)"
     . meta-log-geometry-transform-bqf-signature)
    ("compute\\s+BQF\\s+value"
     . meta-log-geometry-compute-bqf)
    
    ;; Exceptional Lie groups
    ("canonicalize\\s+to\\s+E\\([0-9]+\\)"
     . meta-log-geometry-canonicalize-exceptional)
    ("project\\s+to\\s+24-cell"
     . meta-log-geometry-project-to-f4)
    ("project\\s+to\\s+F4"
     . meta-log-geometry-project-to-f4)
    ("optimize\\s+using\\s+E7"
     . meta-log-geometry-optimize-e7)
    ("embed\\s+in\\s+E8"
     . meta-log-geometry-embed-e8)
    
    ;; Polytope decomposition
    ("decompose\\s+.*\\s+into\\s+\\(tetrahedron\\|cube\\|octahedron\\|dodecahedron\\|icosahedron\\)"
     . meta-log-geometry-decompose-platonic)
    ("fractal\\s+subdivision"
     . meta-log-geometry-fractal-subdivision)
    ("create\\s+hierarchical\\s+polytope"
     . meta-log-geometry-hierarchical-polytope)
    
    ;; N-sphere operations
    ("project\\s+E8\\s+to\\s+\\([0-9]+\\)-sphere"
     . meta-log-geometry-project-e8-to-nsphere)
    ("embed\\s+\\([0-9]+\\)-sphere\\s+to\\s+E8"
     . meta-log-geometry-embed-nsphere-to-e8)
    ("transform\\s+.*\\s+sphere"
     . meta-log-geometry-transform-nsphere)
    
    ;; Visualization
    ("visualize\\s+.*\\s+24-cell"
     . meta-log-geometry-visualize-f4)
    ("show\\s+.*\\s+polytope"
     . meta-log-geometry-show-polytope)
    ("render\\s+.*\\s+decomposition"
     . meta-log-geometry-render-decomposition)))

;;; EOE JSON-RPC Client

(defun meta-log-eoe-call (method params)
  "Call EOE JSON-RPC method with METHOD and PARAMS.
Returns the result or signals an error."
  (let ((url (concat meta-log-eoe-server-url "/rpc"))
        (request-id (random 1000000))
        (json-data (json-encode
                    `((jsonrpc . "2.0")
                      (method . ,method)
                      (params . ,params)
                      (id . ,request-id)))))
    (condition-case err
        (let ((response (request url
                                  :type "POST"
                                  :headers '(("Content-Type" . "application/json"))
                                  :data json-data
                                  :sync t
                                  :timeout meta-log-eoe-timeout)))
          (if (request-response-error-thrown response)
              (error "EOE RPC error: %s" (request-response-error-thrown response))
            (let ((json-response (json-read-from-string
                                  (request-response-data response))))
              (if (cdr (assoc 'error json-response))
                  (error "EOE RPC error: %s"
                         (cdr (assoc 'message (cdr (assoc 'error json-response)))))
                (cdr (assoc 'result json-response))))))
      (error (error "Failed to call EOE: %s" (error-message-string err))))))

(defun meta-log-eoe-ping ()
  "Check if EOE server is available."
  (condition-case err
      (let ((response (request (concat meta-log-eoe-server-url "/health")
                                :type "GET"
                                :sync t
                                :timeout 5)))
        (request-response-status-code response))
    (error nil)))

;;; Natural Language Pattern Handlers

(defun meta-log-geometry-project-dimension (from-dim to-dim)
  "Project from FROM-DIM to TO-DIM dimensions.
Called from natural language pattern matching."
  (interactive "sFrom dimension (e.g., 3D): \nsTo dimension (e.g., 4D): ")
  (let ((from (string-to-number (replace-regexp-in-string "D" "" from-dim)))
        (to (string-to-number (replace-regexp-in-string "D" "" to-dim))))
    (message "Projecting from %dD to %dD..." from to)
    (meta-log-geometry-execute-project-dimension from to)))

(defun meta-log-geometry-dimensional-descent (e-dim)
  "Perform dimensional descent from exceptional Lie group E-DIM.
Called from natural language pattern matching."
  (interactive "sExceptional Lie group (e.g., E8): ")
  (let ((dim (string-to-number (replace-regexp-in-string "E" "" e-dim))))
    (message "Descending from E%d..." dim)
    (meta-log-geometry-execute-dimensional-descent dim)))

(defun meta-log-geometry-apply-bqf (signature)
  "Apply BQF form with SIGNATURE.
Called from natural language pattern matching."
  (interactive "sBQF signature (euclidean/minkowski/lorentz): ")
  (message "Applying %s BQF form..." signature)
  (meta-log-geometry-execute-apply-bqf signature))

(defun meta-log-geometry-canonicalize-exceptional (e-dim)
  "Canonicalize to exceptional Lie group E-DIM.
Called from natural language pattern matching."
  (interactive "sExceptional Lie group (e.g., E8): ")
  (let ((dim (string-to-number (replace-regexp-in-string "E" "" e-dim))))
    (message "Canonicalizing to E%d..." dim)
    (meta-log-geometry-execute-canonicalize dim)))

(defun meta-log-geometry-project-to-f4 ()
  "Project to F4 24-cell.
Called from natural language pattern matching."
  (interactive)
  (message "Projecting to F4 24-cell...")
  (meta-log-geometry-execute-project-f4))

(defun meta-log-geometry-decompose-platonic (solid-name)
  "Decompose into Platonic solid SOLID-NAME.
Called from natural language pattern matching."
  (interactive "sPlatonic solid (tetrahedron/cube/octahedron/dodecahedron/icosahedron): ")
  (message "Decomposing into %s..." solid-name)
  (meta-log-geometry-execute-decompose-platonic solid-name))

;;; M-Expression Commands

(defun meta-log-m-expr-project-dimension (from to &optional point)
  "M-expression: projectDimension[from: FROM; to: TO; point: POINT]"
  (let ((from-dim (if (stringp from)
                      (string-to-number (replace-regexp-in-string "D" "" from))
                    from))
        (to-dim (if (stringp to)
                    (string-to-number (replace-regexp-in-string "D" "" to))
                  to)))
    (meta-log-geometry-execute-project-dimension from-dim to-dim point)))

(defun meta-log-m-expr-apply-bqf (form data)
  "M-expression: applyBQF[form: FORM; data: DATA]"
  (meta-log-geometry-execute-apply-bqf form data))

(defun meta-log-m-expr-decompose-platonic (solid level &optional center radius)
  "M-expression: decomposePlatonic[solid: SOLID; level: LEVEL; center: CENTER; radius: RADIUS]"
  (meta-log-geometry-execute-decompose-platonic solid level center radius))

(defun meta-log-m-expr-canonicalize-e8 (point)
  "M-expression: canonicalizeE8[point: POINT]"
  (meta-log-geometry-execute-canonicalize-e8 point))

(defun meta-log-m-expr-project-to-f4 (e8-point)
  "M-expression: projectToF4[point: E8_POINT]"
  (meta-log-geometry-execute-project-f4 e8-point))

;;; Execution Functions

(defun meta-log-geometry-execute-project-dimension (from-dim to-dim &optional point)
  "Execute dimensional projection from FROM-DIM to TO-DIM.
If POINT is provided, use it; otherwise prompt user."
  (if (not (meta-log-eoe-ping))
      (error "EOE server not available at %s" meta-log-eoe-server-url))
  
  (let ((point-data (or point
                        (read-string "Enter point coordinates (comma-separated): "))))
    (let ((coords (mapcar 'string-to-number
                          (split-string point-data "," t " "))))
      (meta-log-eoe-call "transform_pipeline"
                         `((instance . ((coordinates . ,coords)
                                        (dimension . ,from-dim)))
                           (targetDim . ,to-dim))))))

(defun meta-log-geometry-execute-dimensional-descent (e-dim)
  "Execute dimensional descent from E-DIM."
  (if (not (meta-log-eoe-ping))
      (error "EOE server not available at %s" meta-log-eoe-server-url))
  
  (meta-log-eoe-call "dimensional_descent"
                     `((dimension . ,e-dim))))

(defun meta-log-geometry-execute-apply-bqf (signature &optional data)
  "Execute BQF application with SIGNATURE.
If DATA is provided, use it; otherwise use default."
  (if (not (meta-log-eoe-ping))
      (error "EOE server not available at %s" meta-log-eoe-server-url))
  
  (let ((data-coords (or data
                         (mapcar 'string-to-number
                                 (split-string
                                  (read-string "Enter coordinates (comma-separated): ")
                                  "," t " ")))))
    (meta-log-eoe-call "apply_bqf"
                       `((signature . ,signature)
                         (coordinates . ,data-coords)))))

(defun meta-log-geometry-execute-canonicalize (e-dim &optional point)
  "Execute canonicalization to E-DIM.
If POINT is provided, use it; otherwise use default E8 point."
  (if (not (meta-log-eoe-ping))
      (error "EOE server not available at %s" meta-log-eoe-server-url))
  
  (let ((point-coords (or point
                          (if (= e-dim 8)
                              (read-string "Enter E8 point (8 coordinates, comma-separated): ")
                            (read-string "Enter point coordinates: ")))))
    (let ((coords (mapcar 'string-to-number
                          (split-string point-coords "," t " "))))
      (meta-log-eoe-call "canonicalize"
                         `((point . ,coords)
                           (dimension . ,e-dim))))))

(defun meta-log-geometry-execute-canonicalize-e8 (point)
  "Execute E8 canonicalization for POINT."
  (meta-log-geometry-execute-canonicalize 8 point))

(defun meta-log-geometry-execute-project-f4 (&optional e8-point)
  "Execute F4 24-cell projection.
If E8-POINT is provided, use it; otherwise use default."
  (if (not (meta-log-eoe-ping))
      (error "EOE server not available at %s" meta-log-eoe-server-url))
  
  (let ((point-coords (or e8-point
                          (mapcar 'string-to-number
                                  (split-string
                                   (read-string "Enter E8 point (8 coordinates, comma-separated): ")
                                   "," t " ")))))
    (meta-log-eoe-call "project_to_f4"
                       `((point . ,point-coords)))))

(defun meta-log-geometry-execute-decompose-platonic (solid-name &optional level center radius)
  "Execute Platonic solid decomposition.
SOLID-NAME: tetrahedron, cube, octahedron, dodecahedron, or icosahedron.
LEVEL: subdivision level (default: 1).
CENTER: center coordinates (default: origin).
RADIUS: radius (default: 1.0)."
  (if (not (meta-log-eoe-ping))
      (error "EOE server not available at %s" meta-log-eoe-server-url))
  
  (let ((subdivision-level (or level 1))
        (center-coords (or center
                           (mapcar 'string-to-number
                                   (split-string
                                    (read-string "Enter center coordinates (comma-separated, default: 0,0,0): ")
                                    "," t " "))))
        (solid-radius (or radius 1.0)))
    (meta-log-eoe-call "decompose_platonic"
                       `((solid . ,solid-name)
                         (level . ,subdivision-level)
                         (center . ,center-coords)
                         (radius . ,solid-radius)))))

;;; Integration with meta-log-natural-language

(defun meta-log-nsphere-register-patterns ()
  "Register geometric patterns with meta-log natural language system."
  (when (fboundp 'meta-log-natural-language-register-patterns)
    (dolist (pattern meta-log-geometry-patterns)
      (funcall 'meta-log-natural-language-register-patterns
               (car pattern)
               (cdr pattern)))))

;;; Integration with meta-log-m-expression

(defun meta-log-nsphere-register-m-expressions ()
  "Register geometric M-expressions with meta-log M-expression system."
  (when (fboundp 'meta-log-m-expr-register-command)
    (funcall 'meta-log-m-expr-register-command
             "projectDimension"
             'meta-log-m-expr-project-dimension)
    (funcall 'meta-log-m-expr-register-command
             "applyBQF"
             'meta-log-m-expr-apply-bqf)
    (funcall 'meta-log-m-expr-register-command
             "decomposePlatonic"
             'meta-log-m-expr-decompose-platonic)
    (funcall 'meta-log-m-expr-register-command
             "canonicalizeE8"
             'meta-log-m-expr-canonicalize-e8)
    (funcall 'meta-log-m-expr-register-command
             "projectToF4"
             'meta-log-m-expr-project-to-f4)))

;;; Interactive Commands

(defun meta-log-nsphere-check-eoe ()
  "Check if EOE server is available."
  (interactive)
  (if (meta-log-eoe-ping)
      (message "✓ EOE server is available at %s" meta-log-eoe-server-url)
    (message "✗ EOE server is NOT available at %s" meta-log-eoe-server-url)))

(defun meta-log-nsphere-project-dimension-interactive ()
  "Interactively project between dimensions."
  (interactive)
  (let ((from (read-string "From dimension (e.g., 3D): "))
        (to (read-string "To dimension (e.g., 4D): ")))
    (meta-log-geometry-project-dimension from to)))

(defun meta-log-nsphere-project-to-f4-interactive ()
  "Interactively project to F4 24-cell."
  (interactive)
  (meta-log-geometry-project-to-f4))

(defun meta-log-nsphere-decompose-platonic-interactive ()
  "Interactively decompose a Platonic solid."
  (interactive)
  (let ((solid (completing-read "Platonic solid: "
                                 '("tetrahedron" "cube" "octahedron"
                                   "dodecahedron" "icosahedron")
                                 nil t))
        (level (read-number "Subdivision level: " 1))
        (center (read-string "Center coordinates (comma-separated, default: 0,0,0): "))
        (radius (read-number "Radius: " 1.0)))
    (meta-log-geometry-execute-decompose-platonic
     solid level
     (if (string-empty-p center)
         '(0 0 0)
       (mapcar 'string-to-number (split-string center "," t " ")))
     radius)))

;;; Initialization

(defun meta-log-nsphere-initialize ()
  "Initialize meta-log-nsphere module."
  (meta-log-nsphere-register-patterns)
  (meta-log-nsphere-register-m-expressions)
  (message "meta-log-nsphere initialized"))

;; Initialize on load
(meta-log-nsphere-initialize)

(provide 'meta-log-nsphere)

;;; meta-log-nsphere.el ends here

