<?php
require_once 'JsonDb.php';

$db = new JsonDb();

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    // List all problems
    $problems = $db->getProblems();
    // Sort logic removed for simplicity or can be done in JS, but array_reverse could simulate desc order
    $problems = array_reverse($problems);
    echo json_encode($problems);
} elseif ($method === 'POST') {
    // Create new problem
    $data = json_decode(file_get_contents("php://input"));

    if (!empty($data->title) && !empty($data->description)) {
        $id = $db->createProblem($data->title, $data->description, $data->team ?? '');

        http_response_code(201);
        echo json_encode(["message" => "Problem created successfully.", "id" => $id]);
    } else {
        http_response_code(400);
        echo json_encode(["message" => "Incomplete data."]);
    }
} elseif ($method === 'PATCH') {
    $data = json_decode(file_get_contents("php://input"), true);

    if (isset($data['id'])) {
        if ($db->updateProblem($data['id'], $data)) {
            echo json_encode(["message" => "Problem updated."]);
        } else {
            http_response_code(500);
            echo json_encode(["message" => "Error updating problem."]);
        }
    } else {
        http_response_code(400);
        echo json_encode(["message" => "Missing ID."]);
    }
}
?>