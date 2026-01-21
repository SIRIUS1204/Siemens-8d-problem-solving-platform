<?php
require_once 'JsonDb.php';

$db = new JsonDb();

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    // Get tree for a specific problem
    if (isset($_GET['problem_id'])) {
        $problem_id = $_GET['problem_id'];

        $nodes = $db->getRootCauses($problem_id);

        // Helper to build tree
        function buildTree(array $elements, $parentId = null)
        {
            $branch = array();
            foreach ($elements as $element) {
                // Ensure parent_id is checked correctly (null vs 0 vs string '0' etc)
                // In JSON decoded array, null is null.
                if ($element['parent_id'] == $parentId) {
                    $children = buildTree($elements, $element['id']);
                    if ($children) {
                        $element['children'] = $children;
                    }
                    $branch[] = $element;
                }
            }
            return $branch;
        }

        echo json_encode(buildTree($nodes));
    }
} elseif ($method === 'POST') {
    // Add child node
    $data = json_decode(file_get_contents("php://input"));

    $problem_id = $data->problem_id;
    $parent_id = $data->parent_id ?? null;
    $reason = $data->reason;

    if ($problem_id && $reason) {
        $id = $db->createRootCause($problem_id, $parent_id, $reason);
        http_response_code(201);
        echo json_encode(["message" => "Node added.", "id" => $id]);
    } else {
        http_response_code(400);
        echo json_encode(["message" => "Incomplete data."]);
    }

} elseif ($method === 'PATCH') {
    // Update node (mark as root cause / update action / other fields)
    $data = json_decode(file_get_contents("php://input"), true);

    if (isset($data['id'])) {
        $id = $data['id'];

        // Ensure is_root_cause is treated as boolean/int if present
        if (isset($data['is_root_cause'])) {
            $data['is_root_cause'] = $data['is_root_cause'] ? 1 : 0;
        }

        if ($db->updateRootCause($id, $data)) {
            echo json_encode(["message" => "Node updated."]);
        } else {
            http_response_code(500);
            echo json_encode(["message" => "Error updating node."]);
        }
    } else {
        http_response_code(400);
        echo json_encode(["message" => "Missing ID."]);
    }
}
?>