<?php

class JsonDb
{
    private $filePath;
    private $data;

    public function __construct()
    {
        $this->filePath = __DIR__ . '/../data.json';
        $this->load();
    }

    private function load()
    {
        if (file_exists($this->filePath)) {
            $json = file_get_contents($this->filePath);
            $this->data = json_decode($json, true);
        }

        // Initialize if empty or invalid
        if (!is_array($this->data)) {
            $this->data = [
                'problems' => [],
                'root_causes' => [],
                'next_problem_id' => 1,
                'next_root_cause_id' => 1
            ];
        }
    }

    public function save()
    {
        file_put_contents($this->filePath, json_encode($this->data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
    }

    // PROBLEMS
    public function getProblems()
    {
        // Return mostly recent usage
        return array_values($this->data['problems']);
    }

    public function createProblem($title, $description, $team)
    {
        $id = $this->data['next_problem_id']++;
        $problem = [
            'id' => $id,
            'title' => $title,
            'description' => $description,
            'team' => $team,
            'status' => 'Open',
            'created_at' => date('Y-m-d H:i:s')
        ];
        $this->data['problems'][] = $problem;
        $this->save();
        return $id;
    }

    public function updateProblem($id, $updates)
    {
        foreach ($this->data['problems'] as &$problem) {
            if ($problem['id'] == $id) {
                foreach ($updates as $key => $value) {
                    if ($key !== 'id') {
                        $problem[$key] = $value;
                    }
                }
                $this->save();
                return true;
            }
        }
        return false;
    }

    // ROOT CAUSES
    public function getRootCauses($problemId)
    {
        $result = [];
        foreach ($this->data['root_causes'] as $node) {
            if ($node['problem_id'] == $problemId) {
                $result[] = $node;
            }
        }
        return $result;
    }

    public function createRootCause($problemId, $parentId, $reason)
    {
        $id = $this->data['next_root_cause_id']++;
        $node = [
            'id' => $id,
            'problem_id' => $problemId,
            'parent_id' => $parentId,
            'reason' => $reason,
            'action' => null,
            'is_root_cause' => 0, // 0 for false
            'created_at' => date('Y-m-d H:i:s')
        ];
        $this->data['root_causes'][] = $node;
        $this->save();
        return $id;
    }

    public function updateRootCause($id, $updates)
    {
        foreach ($this->data['root_causes'] as &$node) {
            if ($node['id'] == $id) {
                // Apply all updates
                foreach ($updates as $key => $value) {
                    if ($key !== 'id') { // Prevent ID change
                        $node[$key] = $value;
                    }
                }
                $this->save();
                return true;
            }
        }
        return false;
    }
}
?>